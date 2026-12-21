import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import {
  createSessionToken,
  hashPassword,
  validateEmail,
  validatePassword,
  verifyBootstrapPasscode,
  verifyPassword,
  verifySessionToken,
} from "./auth.server";
import {
  createUser,
  deleteConversation,
  getConversationById,
  listConversationsForUser,
  renameConversation,
  resetMemoryStoreForTests,
  saveConversationRecord,
  toPublicUser,
} from "./store.server";

describe("auth and store security", () => {
  const originalAuthSecret = process.env["AUTH_TOKEN_SECRET"];

  afterEach(() => {
    delete process.env["ADMIN_BOOTSTRAP_PASSCODE"];
    delete process.env["SUPABASE_URL"];
    delete process.env["SUPABASE_SECRET_KEY"];
    if (originalAuthSecret === undefined) delete process.env["AUTH_TOKEN_SECRET"];
    else process.env["AUTH_TOKEN_SECRET"] = originalAuthSecret;
    resetMemoryStoreForTests();
  });

  it("hashes and verifies passwords with per-user scrypt salts", () => {
    const hashA = hashPassword("StrongPass!123");
    const hashB = hashPassword("StrongPass!123");
    expect(hashA).not.toBe(hashB);
    expect(verifyPassword("StrongPass!123", hashA)).toBe(true);
    expect(verifyPassword("WrongPass!123", hashA)).toBe(false);
    expect(verifyPassword("StrongPass!123", "malformed")).toBe(false);
  });

  it("creates, verifies, and rejects tampered HMAC session tokens", () => {
    const token = createSessionToken({ id: "usr_123", role: "researcher" });
    const payload = verifySessionToken(token);
    expect(payload?.sub).toBe("usr_123");
    expect(payload?.role).toBe("researcher");

    const tampered = token.slice(0, -1) + (token.endsWith("a") ? "b" : "a");
    expect(verifySessionToken(tampered)).toBeNull();
    expect(verifySessionToken("invalid-token")).toBeNull();
  });

  it("isolates conversation lists by user and preserves independent records", async () => {
    delete process.env["SUPABASE_URL"];
    delete process.env["SUPABASE_SECRET_KEY"];
    const userA = await createUser({
      email: "user-a@example.test",
      displayName: "Synthetic User A",
      role: "user",
      passwordHash: hashPassword("SyntheticPassA123"),
    });
    const userB = await createUser({
      email: "user-b@example.test",
      displayName: "Synthetic User B",
      role: "user",
      passwordHash: hashPassword("SyntheticPassB123"),
    });

    const conversationA = await saveConversationRecord({
      userId: userA.id,
      title: "User A synthetic conversation",
      messages: [{ role: "user", content: "Synthetic question for user A." }],
    });
    const conversationB = await saveConversationRecord({
      userId: userB.id,
      title: "User B synthetic conversation",
      messages: [{ role: "user", content: "Synthetic question for user B." }],
    });

    const listA = await listConversationsForUser(userA.id);
    const listB = await listConversationsForUser(userB.id);
    expect(listA.map((item) => item.id)).toEqual([conversationA.id]);
    expect(listB.map((item) => item.id)).toEqual([conversationB.id]);

    const renamed = await renameConversation(conversationA.id, "Updated synthetic title");
    expect(renamed?.title).toBe("Updated synthetic title");
    expect(await getConversationById(conversationB.id)).toMatchObject({
      userId: userB.id,
      title: "User B synthetic conversation",
    });
    expect(await deleteConversation(conversationA.id)).toBe(true);
    expect(await getConversationById(conversationA.id)).toBeNull();
    expect(await getConversationById(conversationB.id)).not.toBeNull();
  });

  it("rejects expired session tokens even when their HMAC signature is valid", () => {
    const secret = "synthetic-stable-session-secret";
    process.env["AUTH_TOKEN_SECRET"] = secret;
    const payload = Buffer.from(
      JSON.stringify({ sub: "usr_expired", role: "user", exp: Date.now() - 1000 }),
      "utf8",
    ).toString("base64url");
    const signature = createHmac("sha256", secret).update(payload).digest("base64url");

    expect(verifySessionToken(`${payload}.${signature}`)).toBeNull();
  });

  it("verifies tokens only with the configured stable signing secret", () => {
    process.env["AUTH_TOKEN_SECRET"] = "synthetic-stable-session-secret";
    const token = createSessionToken({ id: "usr_stable", role: "researcher" });

    expect(verifySessionToken(token)?.sub).toBe("usr_stable");

    process.env["AUTH_TOKEN_SECRET"] = "different-synthetic-session-secret";
    expect(verifySessionToken(token)).toBeNull();
  });

  it("validates email, password, and bootstrap passcode safely", () => {
    expect(validateEmail("student@university.edu")).toBe(true);
    expect(validateEmail("not-an-email")).toBe(false);
    expect(validatePassword("short")).not.toBeNull();
    expect(validatePassword("ValidPassword123")).toBeNull();

    expect(verifyBootstrapPasscode("anything")).toBe(false);
    process.env["ADMIN_BOOTSTRAP_PASSCODE"] = "SuperSecretBoot2026";
    expect(verifyBootstrapPasscode("SuperSecretBoot2026")).toBe(true);
    expect(verifyBootstrapPasscode("wrong")).toBe(false);
  });

  it("strips passwordHash from public user DTOs and persists conversations per user", async () => {
    const user = await createUser({
      email: "researcher@example.edu",
      displayName: "Researcher",
      role: "user",
      passwordHash: hashPassword("ResearchPass99"),
    });
    const pub = toPublicUser(user);
    expect("passwordHash" in pub).toBe(false);

    const saved = await saveConversationRecord({
      userId: user.id,
      title: "Diabetes review",
      messages: [
        { role: "user", content: "Explain insulin resistance." },
        { role: "assistant", content: "Insulin resistance reduces cellular glucose uptake." },
      ],
    });
    const loaded = await getConversationById(saved.id);
    expect(loaded?.userId).toBe(user.id);
    expect(loaded?.messages).toHaveLength(2);

    expect(await deleteConversation(saved.id)).toBe(true);
    expect(await getConversationById(saved.id)).toBeNull();
  });
});

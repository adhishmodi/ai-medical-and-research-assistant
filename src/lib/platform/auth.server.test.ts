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
  resetMemoryStoreForTests,
  saveConversationRecord,
  toPublicUser,
} from "./store.server";

describe("auth and store security", () => {
  afterEach(() => {
    delete process.env["ADMIN_BOOTSTRAP_PASSCODE"];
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

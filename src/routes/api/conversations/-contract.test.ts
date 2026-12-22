import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Route as ConversationDetailRoute } from "./$id";
import { Route as ConversationsRoute } from "./index";
import { createSessionToken, hashPassword } from "@/lib/platform/auth.server";
import { createUser, resetMemoryStoreForTests } from "@/lib/platform/store.server";

type RequestContext = { request: Request };
type PostHandler = (context: RequestContext) => Promise<Response>;
type GetHandler = (context: RequestContext) => Promise<Response>;
type DetailContext = { request: Request; params: { id: string } };
type DetailHandler = (context: DetailContext) => Promise<Response>;

function getIndexHandlers(): { GET: GetHandler; POST: PostHandler } {
  const server = ConversationsRoute.options.server as unknown as {
    handlers: { GET: GetHandler; POST: PostHandler };
  };
  return server.handlers;
}

function getDetailHandlers(): {
  GET: DetailHandler;
  PATCH: DetailHandler;
  DELETE: DetailHandler;
} {
  const server = ConversationDetailRoute.options.server as unknown as {
    handlers: { GET: DetailHandler; PATCH: DetailHandler; DELETE: DetailHandler };
  };
  return server.handlers;
}

function request(method: string, token?: string, body?: string): Request {
  return new Request("https://example.test/api/conversations", {
    method,
    headers: {
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(body ? { "content-type": "application/json" } : {}),
    },
    ...(body ? { body } : {}),
  });
}

const originalAuthSecret = process.env["AUTH_TOKEN_SECRET"];
const originalSupabaseUrl = process.env["SUPABASE_URL"];
const originalSupabaseSecret = process.env["SUPABASE_SECRET_KEY"];

describe("conversation API authentication and ownership contracts", () => {
  beforeEach(() => {
    resetMemoryStoreForTests();
    delete process.env["SUPABASE_URL"];
    delete process.env["SUPABASE_SECRET_KEY"];
    process.env["AUTH_TOKEN_SECRET"] = "synthetic-conversation-api-secret";
  });

  afterEach(() => {
    resetMemoryStoreForTests();
    if (originalAuthSecret === undefined) delete process.env["AUTH_TOKEN_SECRET"];
    else process.env["AUTH_TOKEN_SECRET"] = originalAuthSecret;
    if (originalSupabaseUrl === undefined) delete process.env["SUPABASE_URL"];
    else process.env["SUPABASE_URL"] = originalSupabaseUrl;
    if (originalSupabaseSecret === undefined) delete process.env["SUPABASE_SECRET_KEY"];
    else process.env["SUPABASE_SECRET_KEY"] = originalSupabaseSecret;
  });

  it("requires a valid session for protected conversation routes", async () => {
    const handlers = getIndexHandlers();
    const missing = await handlers.GET({ request: request("GET") });
    const malformed = await handlers.GET({
      request: request("GET", "not-a-valid-session"),
    });

    expect(missing.status).toBe(401);
    expect(malformed.status).toBe(401);
  });

  it("enforces conversation ownership for list, read, rename and delete", async () => {
    const userA = await createUser({
      email: "owner@example.test",
      displayName: "Synthetic Owner",
      role: "user",
      passwordHash: hashPassword("SyntheticPass123"),
    });
    const userB = await createUser({
      email: "other@example.test",
      displayName: "Synthetic Other",
      role: "user",
      passwordHash: hashPassword("SyntheticPass456"),
    });
    const tokenA = createSessionToken(userA);
    const tokenB = createSessionToken(userB);
    const index = getIndexHandlers();
    const detail = getDetailHandlers();

    const created = await index.POST({
      request: request(
        "POST",
        tokenA,
        JSON.stringify({
          title: "Synthetic owner conversation",
          messages: [{ role: "user", content: "Explain a synthetic research question." }],
        }),
      ),
    });
    expect(created.status).toBe(201);
    const createdPayload = (await created.json()) as {
      conversation: { id: string; userId: string; title: string };
    };
    const conversationId = createdPayload.conversation.id;
    expect(createdPayload.conversation.userId).toBe(userA.id);

    const ownerList = await index.GET({ request: request("GET", tokenA) });
    const otherList = await index.GET({ request: request("GET", tokenB) });
    expect(ownerList.status).toBe(200);
    expect(otherList.status).toBe(200);
    expect((await ownerList.json()).conversations).toHaveLength(1);
    expect((await otherList.json()).conversations).toHaveLength(0);

    const params = { id: conversationId };
    const deniedRead = await detail.GET({ request: request("GET", tokenB), params });
    const deniedRename = await detail.PATCH({
      request: request("PATCH", tokenB, JSON.stringify({ title: "Hijacked title" })),
      params,
    });
    const deniedDelete = await detail.DELETE({ request: request("DELETE", tokenB), params });
    expect(deniedRead.status).toBe(403);
    expect(deniedRename.status).toBe(403);
    expect(deniedDelete.status).toBe(403);

    const ownerRead = await detail.GET({ request: request("GET", tokenA), params });
    expect(ownerRead.status).toBe(200);
    const renamed = await detail.PATCH({
      request: request("PATCH", tokenA, JSON.stringify({ title: "Updated synthetic title" })),
      params,
    });
    expect(renamed.status).toBe(200);
    expect((await renamed.json()).conversation.title).toBe("Updated synthetic title");

    const deleted = await detail.DELETE({ request: request("DELETE", tokenA), params });
    expect(deleted.status).toBe(200);
    expect(await deleted.json()).toMatchObject({ deleted: true });
    const missingAfterDelete = await detail.GET({ request: request("GET", tokenA), params });
    expect(missingAfterDelete.status).toBe(404);
  });
});

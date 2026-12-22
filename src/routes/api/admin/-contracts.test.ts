import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Route as RagEvalRoute } from "./rag-eval";
import { Route as AdminUserRoute } from "./users/$id";
import { createSessionToken, hashPassword } from "@/lib/platform/auth.server";
import { createUser, resetMemoryStoreForTests } from "@/lib/platform/store.server";

type RequestContext = { request: Request };
type PostHandler = (context: RequestContext) => Promise<Response>;
type PatchContext = { request: Request; params: { id: string } };
type PatchHandler = (context: PatchContext) => Promise<Response>;

function getRagEvalHandler(): PostHandler {
  const server = RagEvalRoute.options.server as unknown as {
    handlers: { POST: PostHandler };
  };
  return server.handlers.POST;
}

function getAdminPatchHandler(): PatchHandler {
  const server = AdminUserRoute.options.server as unknown as {
    handlers: { PATCH: PatchHandler };
  };
  return server.handlers.PATCH;
}

function makeRequest(method: string, token?: string, body?: string): Request {
  return new Request("https://example.test/api/admin", {
    method,
    headers: {
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(body ? { "content-type": "application/json" } : {}),
    },
    ...(body ? { body } : {}),
  });
}

async function addUser(email: string, role: "user" | "researcher" | "admin") {
  return createUser({
    email,
    displayName: email.split("@")[0] ?? "Synthetic User",
    role,
    passwordHash: hashPassword("SyntheticPass123"),
  });
}

const originalAuthSecret = process.env["AUTH_TOKEN_SECRET"];
const originalSupabaseUrl = process.env["SUPABASE_URL"];
const originalSupabaseSecret = process.env["SUPABASE_SECRET_KEY"];

describe("admin authorization and RAG evaluation API contracts", () => {
  beforeEach(() => {
    resetMemoryStoreForTests();
    delete process.env["SUPABASE_URL"];
    delete process.env["SUPABASE_SECRET_KEY"];
    process.env["AUTH_TOKEN_SECRET"] = "synthetic-admin-api-secret";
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

  it("allows only administrators to execute deterministic RAG evaluation", async () => {
    const user = await addUser("standard-user@example.test", "user");
    const admin = await addUser("rag-admin@example.test", "admin");
    const userToken = createSessionToken(user);
    const adminToken = createSessionToken(admin);
    const handler = getRagEvalHandler();

    const anonymous = await handler({ request: makeRequest("POST") });
    const standardUser = await handler({ request: makeRequest("POST", userToken) });
    expect(anonymous.status).toBe(401);
    expect(standardUser.status).toBe(403);

    const allowed = await handler({ request: makeRequest("POST", adminToken) });
    const payload = (await allowed.json()) as {
      summary: { queryCount: number; datasetNote: string; results: unknown[] };
    };
    expect(allowed.status).toBe(200);
    expect(payload.summary.queryCount).toBeGreaterThan(0);
    expect(payload.summary.results).toHaveLength(payload.summary.queryCount);
    expect(payload.summary.datasetNote).toContain("synthetic fixture benchmark");
  });

  it("rejects invalid roles and protects the last active administrator", async () => {
    const admin = await addUser("only-admin@example.test", "admin");
    const token = createSessionToken(admin);
    const handler = getAdminPatchHandler();
    const params = { id: admin.id };

    const invalidRole = await handler({
      request: makeRequest("PATCH", token, JSON.stringify({ role: "superuser" })),
      params,
    });
    expect(invalidRole.status).toBe(400);

    const demoteLastAdmin = await handler({
      request: makeRequest("PATCH", token, JSON.stringify({ role: "user" })),
      params,
    });
    expect(demoteLastAdmin.status).toBe(409);

    const deactivateLastAdmin = await handler({
      request: makeRequest("PATCH", token, JSON.stringify({ isActive: false })),
      params,
    });
    expect(deactivateLastAdmin.status).toBe(409);
  });

  it("denies non-admin role changes and permits a change when another admin remains", async () => {
    const standardUser = await addUser("non-admin@example.test", "user");
    const adminA = await addUser("admin-a@example.test", "admin");
    const adminB = await addUser("admin-b@example.test", "admin");
    const handler = getAdminPatchHandler();
    const params = { id: adminB.id };

    const denied = await handler({
      request: makeRequest(
        "PATCH",
        createSessionToken(standardUser),
        JSON.stringify({ role: "researcher" }),
      ),
      params,
    });
    expect(denied.status).toBe(403);

    const allowed = await handler({
      request: makeRequest(
        "PATCH",
        createSessionToken(adminA),
        JSON.stringify({ role: "researcher" }),
      ),
      params,
    });
    expect(allowed.status).toBe(200);
    expect((await allowed.json()).user.role).toBe("researcher");
  });
});

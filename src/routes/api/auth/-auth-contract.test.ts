import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Route as LoginRoute } from "./login";
import { Route as RegisterRoute } from "./register";
import { hashPassword, verifySessionToken } from "@/lib/platform/auth.server";
import { createUser, resetMemoryStoreForTests, updateUser } from "@/lib/platform/store.server";

type PostHandler = (context: { request: Request }) => Promise<Response>;

function getPostHandler(route: typeof LoginRoute | typeof RegisterRoute): PostHandler {
  const server = route.options.server as unknown as {
    handlers: { POST: PostHandler };
  };
  return server.handlers.POST;
}

function makeRequest(body: string): Request {
  return new Request("https://example.test/api/auth", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });
}

const originalAuthSecret = process.env["AUTH_TOKEN_SECRET"];
const originalSupabaseUrl = process.env["SUPABASE_URL"];
const originalSupabaseSecret = process.env["SUPABASE_SECRET_KEY"];

describe("registration and login API contracts", () => {
  beforeEach(() => {
    resetMemoryStoreForTests();
    delete process.env["SUPABASE_URL"];
    delete process.env["SUPABASE_SECRET_KEY"];
    process.env["AUTH_TOKEN_SECRET"] = "synthetic-api-session-secret";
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

  it("rejects malformed registration JSON and invalid fields", async () => {
    const handler = getPostHandler(RegisterRoute);
    const malformed = await handler({ request: makeRequest("{invalid") });
    expect(malformed.status).toBe(400);

    const invalid = await handler({
      request: makeRequest(
        JSON.stringify({
          email: "not-an-email",
          password: "short",
          displayName: "A",
        }),
      ),
    });
    expect(invalid.status).toBe(400);
    expect(await invalid.json()).toMatchObject({
      error: "Please enter a valid email address.",
    });
  });

  it("forces self-registration to the user role and omits password hashes", async () => {
    const handler = getPostHandler(RegisterRoute);
    const body = {
      email: " Synthetic.User@Example.Test ",
      password: "SyntheticPass123",
      displayName: "Synthetic User",
      role: "admin",
    };

    const response = await handler({ request: makeRequest(JSON.stringify(body)) });
    const payload = (await response.json()) as {
      token: string;
      user: Record<string, unknown>;
      storageMode: string;
    };

    expect(response.status).toBe(201);
    expect(payload.user).toMatchObject({
      email: "synthetic.user@example.test",
      displayName: "Synthetic User",
      role: "user",
    });
    expect(payload.user).not.toHaveProperty("passwordHash");
    expect(verifySessionToken(payload.token)).toMatchObject({
      sub: payload.user["id"],
      role: "user",
    });
    expect(payload.storageMode).toBe("memory");

    const duplicate = await handler({ request: makeRequest(JSON.stringify(body)) });
    expect(duplicate.status).toBe(409);
  });

  it("rejects invalid login credentials with a generic 401 response", async () => {
    await createUser({
      email: "login-user@example.test",
      displayName: "Login User",
      role: "user",
      passwordHash: hashPassword("SyntheticPass123"),
    });

    const response = await getPostHandler(LoginRoute)({
      request: makeRequest(
        JSON.stringify({ email: "login-user@example.test", password: "WrongPass123" }),
      ),
    });

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({ error: "Invalid email or password." });
  });

  it("returns a valid session and public user for successful login", async () => {
    const user = await createUser({
      email: "valid-login@example.test",
      displayName: "Valid Login",
      role: "researcher",
      passwordHash: hashPassword("SyntheticPass123"),
    });

    const response = await getPostHandler(LoginRoute)({
      request: makeRequest(
        JSON.stringify({ email: "VALID-LOGIN@example.test", password: "SyntheticPass123" }),
      ),
    });
    const payload = (await response.json()) as {
      token: string;
      user: Record<string, unknown>;
    };

    expect(response.status).toBe(200);
    expect(payload.user).toMatchObject({
      id: user.id,
      email: "valid-login@example.test",
      role: "researcher",
    });
    expect(payload.user).not.toHaveProperty("passwordHash");
    expect(verifySessionToken(payload.token)).toMatchObject({
      sub: user.id,
      role: "researcher",
    });
  });

  it("denies login for a deactivated account", async () => {
    const user = await createUser({
      email: "inactive-user@example.test",
      displayName: "Inactive User",
      role: "user",
      passwordHash: hashPassword("SyntheticPass123"),
    });
    await updateUser(user.id, { isActive: false });

    const response = await getPostHandler(LoginRoute)({
      request: makeRequest(
        JSON.stringify({ email: "inactive-user@example.test", password: "SyntheticPass123" }),
      ),
    });

    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({
      error: "This account has been deactivated. Contact an administrator.",
    });
  });
});

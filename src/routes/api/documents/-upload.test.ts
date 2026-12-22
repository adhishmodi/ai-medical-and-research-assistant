import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Route } from "./index";
import { createSessionToken, hashPassword } from "@/lib/platform/auth.server";
import { createUser, resetMemoryStoreForTests } from "@/lib/platform/store.server";

type HandlerContext = { request: Request };
type PostHandler = (context: HandlerContext) => Promise<Response>;
type GetHandler = (context: HandlerContext) => Promise<Response>;

function getHandlers(): { GET: GetHandler; POST: PostHandler } {
  const server = Route.options.server as unknown as {
    handlers: { GET: GetHandler; POST: PostHandler };
  };
  return server.handlers;
}

function makeUploadRequest(token: string | undefined, file?: File): Request {
  const formData = new FormData();
  if (file) formData.append("file", file);
  return new Request("https://example.test/api/documents", {
    method: "POST",
    headers: token ? { authorization: `Bearer ${token}` } : {},
    body: formData,
  });
}

const originalAuthSecret = process.env["AUTH_TOKEN_SECRET"];
const originalSupabaseUrl = process.env["SUPABASE_URL"];
const originalSupabaseSecret = process.env["SUPABASE_SECRET_KEY"];

describe("document upload API contract", () => {
  let token: string;

  beforeEach(async () => {
    resetMemoryStoreForTests();
    delete process.env["SUPABASE_URL"];
    delete process.env["SUPABASE_SECRET_KEY"];
    process.env["AUTH_TOKEN_SECRET"] = "synthetic-document-api-secret";
    const user = await createUser({
      email: "document-owner@example.test",
      displayName: "Synthetic Document Owner",
      role: "user",
      passwordHash: hashPassword("SyntheticPass123"),
    });
    token = createSessionToken(user);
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

  it("rejects unauthenticated uploads and multipart requests without a file", async () => {
    const handlers = getHandlers();
    const unauthorized = await handlers.POST({
      request: makeUploadRequest(undefined),
    });
    expect(unauthorized.status).toBe(401);

    const missingFile = await handlers.POST({
      request: makeUploadRequest(token),
    });
    expect(missingFile.status).toBe(400);
    expect(await missingFile.json()).toMatchObject({ error: "No file was provided." });
  });

  it("rejects unsupported extensions and mismatched MIME types", async () => {
    const handlers = getHandlers();
    const unsupported = await handlers.POST({
      request: makeUploadRequest(
        token,
        new File(["synthetic payload"], "payload.exe", { type: "application/octet-stream" }),
      ),
    });
    expect(unsupported.status).toBe(400);

    const mismatched = await handlers.POST({
      request: makeUploadRequest(
        token,
        new File(["synthetic plain text content"], "research.txt", {
          type: "application/pdf",
        }),
      ),
    });
    expect(mismatched.status).toBe(400);
    expect(await mismatched.json()).toMatchObject({
      error: "File content type does not match the file extension.",
    });
  });

  it("rejects a spoofed PDF and accepts a valid synthetic text document", async () => {
    const handlers = getHandlers();
    const spoofed = await handlers.POST({
      request: makeUploadRequest(
        token,
        new File(["This is text disguised as a PDF document."], "spoofed.pdf", {
          type: "application/pdf",
        }),
      ),
    });
    expect(spoofed.status).toBe(422);

    const content =
      "Synthetic biomedical research document content is sufficiently long for extraction and chunking.";
    const uploaded = await handlers.POST({
      request: makeUploadRequest(
        token,
        new File([content], "synthetic-research.txt", { type: "text/plain" }),
      ),
    });
    const payload = (await uploaded.json()) as {
      document: { filename: string; status: string; userId: string; wordCount: number };
    };

    expect(uploaded.status).toBe(201);
    expect(payload.document).toMatchObject({
      filename: "synthetic-research.txt",
      status: "ready",
      wordCount: expect.any(Number),
    });

    const listed = await handlers.GET({
      request: new Request("https://example.test/api/documents", {
        headers: { authorization: `Bearer ${token}` },
      }),
    });
    expect(listed.status).toBe(200);
    expect((await listed.json()).documents).toHaveLength(1);
  });
});

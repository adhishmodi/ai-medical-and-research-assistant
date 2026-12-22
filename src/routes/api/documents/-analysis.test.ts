import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Route as AskDocumentRoute } from "./$id/ask";
import { Route as SummarizeDocumentRoute } from "./$id/summarize";
import { createSessionToken, hashPassword } from "@/lib/platform/auth.server";
import {
  createDocumentWithChunks,
  createUser,
  resetMemoryStoreForTests,
} from "@/lib/platform/store.server";

type DetailContext = { request: Request; params: { id: string } };
type PostHandler = (context: DetailContext) => Promise<Response>;

function getPostHandler(route: typeof AskDocumentRoute | typeof SummarizeDocumentRoute): PostHandler {
  const server = route.options.server as unknown as {
    handlers: { POST: PostHandler };
  };
  return server.handlers.POST;
}

function makeRequest(token: string, body?: string): Request {
  return new Request("https://example.test/api/documents/synthetic-id", {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      ...(body ? { "content-type": "application/json" } : {}),
    },
    ...(body ? { body } : {}),
  });
}

const originalAuthSecret = process.env["AUTH_TOKEN_SECRET"];
const originalSupabaseUrl = process.env["SUPABASE_URL"];
const originalSupabaseSecret = process.env["SUPABASE_SECRET_KEY"];
const providerEnvNames = [
  "GEMINI_API_KEY",
  "OPENAI_API_KEY",
  "ANTHROPIC_API_KEY",
  "GROQ_API_KEY",
] as const;
const originalProviderEnv = Object.fromEntries(
  providerEnvNames.map((name) => [name, process.env[name]]),
);

describe("document analysis API contract", () => {
  beforeEach(() => {
    resetMemoryStoreForTests();
    delete process.env["SUPABASE_URL"];
    delete process.env["SUPABASE_SECRET_KEY"];
    process.env["AUTH_TOKEN_SECRET"] = "synthetic-document-analysis-secret";
    for (const name of providerEnvNames) delete process.env[name];
  });

  afterEach(() => {
    resetMemoryStoreForTests();
    if (originalAuthSecret === undefined) delete process.env["AUTH_TOKEN_SECRET"];
    else process.env["AUTH_TOKEN_SECRET"] = originalAuthSecret;
    if (originalSupabaseUrl === undefined) delete process.env["SUPABASE_URL"];
    else process.env["SUPABASE_URL"] = originalSupabaseUrl;
    if (originalSupabaseSecret === undefined) delete process.env["SUPABASE_SECRET_KEY"];
    else process.env["SUPABASE_SECRET_KEY"] = originalSupabaseSecret;
    for (const name of providerEnvNames) {
      const original = originalProviderEnv[name];
      if (original === undefined) delete process.env[name];
      else process.env[name] = original;
    }
  });

  it("allows only the document owner to ask questions and returns grounded fallback citations", async () => {
    const owner = await createUser({
      email: "analysis-owner@example.test",
      displayName: "Analysis Owner",
      role: "user",
      passwordHash: hashPassword("SyntheticPass123"),
    });
    const other = await createUser({
      email: "analysis-other@example.test",
      displayName: "Analysis Other",
      role: "user",
      passwordHash: hashPassword("SyntheticPass456"),
    });
    const doc = await createDocumentWithChunks(
      {
        userId: owner.id,
        filename: "synthetic-research.txt",
        mimeType: "text/plain",
        sizeBytes: 128,
        pageCount: null,
        wordCount: 18,
        charCount: 128,
        status: "ready",
        errorMessage: null,
        summary: null,
        contentHash: "a".repeat(64),
      },
      [
        {
          chunkIndex: 0,
          content:
            "Synthetic randomized clinical trial evidence describes research methods, outcomes, and limitations for educational review.",
        },
      ],
    );
    const params = { id: doc.id };
    const handler = getPostHandler(AskDocumentRoute);

    const invalidQuestion = await handler({
      request: makeRequest(
        createSessionToken(owner),
        JSON.stringify({ question: "abc" }),
      ),
      params,
    });
    expect(invalidQuestion.status).toBe(400);

    const denied = await handler({
      request: makeRequest(
        createSessionToken(other),
        JSON.stringify({ question: "Summarize the trial evidence" }),
      ),
      params,
    });
    expect(denied.status).toBe(403);

    const allowed = await handler({
      request: makeRequest(
        createSessionToken(owner),
        JSON.stringify({ question: "Summarize the trial evidence" }),
      ),
      params,
    });
    const payload = (await allowed.json()) as {
      result: { responseMode: string; citations: Array<{ citationId: string }> };
    };
    expect(allowed.status).toBe(200);
    expect(payload.result.responseMode).toBe("extractive_fallback");
    expect(payload.result.citations.length).toBeGreaterThan(0);
    expect(payload.result.citations[0]?.citationId).toBe("D1");
  });

  it("returns safe errors for empty document chunks and unavailable summarization", async () => {
    const owner = await createUser({
      email: "summary-owner@example.test",
      displayName: "Summary Owner",
      role: "user",
      passwordHash: hashPassword("SyntheticPass123"),
    });
    const token = createSessionToken(owner);
    const emptyDoc = await createDocumentWithChunks(
      {
        userId: owner.id,
        filename: "empty-synthetic.txt",
        mimeType: "text/plain",
        sizeBytes: 0,
        pageCount: null,
        wordCount: 0,
        charCount: 0,
        status: "ready",
        errorMessage: null,
        summary: null,
        contentHash: "b".repeat(64),
      },
      [],
    );
    const params = { id: emptyDoc.id };
    const summarize = getPostHandler(SummarizeDocumentRoute);

    const empty = await summarize({ request: makeRequest(token), params });
    expect(empty.status).toBe(422);
    expect(await empty.json()).toMatchObject({
      error: "Document contains no extracted text chunks.",
    });

    const populatedDoc = await createDocumentWithChunks(
      {
        userId: owner.id,
        filename: "populated-synthetic.txt",
        mimeType: "text/plain",
        sizeBytes: 128,
        pageCount: null,
        wordCount: 18,
        charCount: 128,
        status: "ready",
        errorMessage: null,
        summary: null,
        contentHash: "c".repeat(64),
      },
      [
        {
          chunkIndex: 0,
          content:
            "Synthetic biomedical research text with methods, study limitations, outcomes, and educational relevance.",
        },
      ],
    );

    const unavailable = await summarize({
      request: makeRequest(token),
      params: { id: populatedDoc.id },
    });
    expect(unavailable.status).toBe(503);
    expect((await unavailable.json()).error).toContain("AI summarization is currently unavailable");
  });
});

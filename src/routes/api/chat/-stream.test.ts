import { describe, expect, it } from "vitest";
import { MAX_QUESTION_LENGTH } from "@/lib/assistant-core.server";
import { Route } from "./stream";

async function postChat(body: string): Promise<Response> {
  const server = Route.options.server as unknown as {
    handlers: { POST: (context: { request: Request }) => Promise<Response> };
  };
  return server.handlers.POST({
    request: new Request("https://example.test/api/chat/stream", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    }),
  });
}

describe("POST /api/chat/stream request contract", () => {
  it("returns 400 for malformed JSON without starting a stream", async () => {
    const response = await postChat("{invalid");

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: "Invalid JSON request body.",
    });
  });

  it("rejects missing, empty and too-short questions", async () => {
    for (const body of [
      "{}",
      JSON.stringify({ question: "" }),
      JSON.stringify({ question: "  abc " }),
    ]) {
      const response = await postChat(body);
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        error: "Please enter a question of at least 6 characters.",
      });
    }
  });

  it("rejects questions longer than the configured maximum", async () => {
    const response = await postChat(
      JSON.stringify({ question: "a".repeat(MAX_QUESTION_LENGTH + 1) }),
    );

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      error: `Question must be ${MAX_QUESTION_LENGTH} characters or fewer.`,
    });
  });
});

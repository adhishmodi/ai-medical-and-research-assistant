import { beforeEach, describe, expect, it, vi } from "vitest";
import { Route } from "./stream";

const { runAssistantPipelineMock, sanitizeHistoryMock } = vi.hoisted(() => ({
  runAssistantPipelineMock: vi.fn(),
  sanitizeHistoryMock: vi.fn((history: unknown) => (Array.isArray(history) ? history : [])),
}));

vi.mock("@/lib/assistant-core.server", () => ({
  MAX_QUESTION_LENGTH: 2000,
  runAssistantPipeline: runAssistantPipelineMock,
  sanitizeHistory: sanitizeHistoryMock,
}));

type HandlerContext = { request: Request };
type PostHandler = (context: HandlerContext) => Promise<Response>;

function getPostHandler(): PostHandler {
  const server = Route.options.server as unknown as {
    handlers: { POST: PostHandler };
  };
  return server.handlers.POST;
}

function makeRequest(signal?: AbortSignal): Request {
  return new Request("https://example.test/api/chat/stream", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      question: "Explain clinical trial phases",
      history: [{ role: "user", content: "Earlier question" }],
      ragOptions: { topK: 5 },
    }),
    ...(signal ? { signal } : {}),
  });
}

describe("POST /api/chat/stream SSE contract", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sanitizeHistoryMock.mockImplementation((history: unknown) =>
      Array.isArray(history) ? history : [],
    );
  });

  it("returns correctly framed SSE events for a valid request", async () => {
    const result = {
      topic: "Clinical trial phases",
      summary: "Educational summary",
      keyInformation: [],
      considerations: [],
      whenToSeekCare: [],
      sources: [],
      meta: {},
    };

    runAssistantPipelineMock.mockImplementation(
      async (input: { onEvent: (event: unknown) => void }) => {
        input.onEvent({ type: "stage", stage: "routing", message: "Routing" });
        input.onEvent({ type: "delta", text: "A clinical trial " });
        input.onEvent({ type: "complete", result });
        return result;
      },
    );

    const response = await getPostHandler()({ request: makeRequest() });
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/event-stream; charset=utf-8");
    expect(response.headers.get("cache-control")).toBe("no-cache, no-transform");
    expect(body.endsWith("\n\n")).toBe(true);

    const frames = body
      .trim()
      .split("\n\n")
      .map((frame) => {
        expect(frame.startsWith("data: ")).toBe(true);
        return JSON.parse(frame.slice(6)) as { type: string; [key: string]: unknown };
      });

    expect(frames.map((event) => event.type)).toEqual(["stage", "delta", "complete"]);
    expect(frames[1]).toMatchObject({ type: "delta", text: "A clinical trial " });
    expect(frames[2]).toMatchObject({ type: "complete", result });
    expect(runAssistantPipelineMock).toHaveBeenCalledOnce();
    expect(runAssistantPipelineMock).toHaveBeenCalledWith(
      expect.objectContaining({
        question: "Explain clinical trial phases",
        history: [{ role: "user", content: "Earlier question" }],
        ragOptions: { topK: 5 },
        signal: expect.any(AbortSignal),
        onEvent: expect.any(Function),
      }),
    );
  });

  it("converts pipeline failures into a framed error event", async () => {
    runAssistantPipelineMock.mockRejectedValue(new Error("Synthetic pipeline failure"));

    const response = await getPostHandler()({ request: makeRequest() });
    const frames = (await response.text())
      .trim()
      .split("\n\n")
      .map((frame) => JSON.parse(frame.slice(6)) as { type: string; message?: string });

    expect(response.status).toBe(200);
    expect(frames).toEqual([{ type: "error", message: "Synthetic pipeline failure" }]);
  });

  it("passes request cancellation through to the assistant pipeline", async () => {
    const controller = new AbortController();
    let receivedSignal: AbortSignal | undefined;

    runAssistantPipelineMock.mockImplementation(
      (input: { signal: AbortSignal }) =>
        new Promise((_, reject) => {
          receivedSignal = input.signal;
          input.signal.addEventListener(
            "abort",
            () => reject(new Error("Request cancelled by user.")),
            { once: true },
          );
        }),
    );

    const response = await getPostHandler()({ request: makeRequest(controller.signal) });
    controller.abort();
    const body = await response.text();

    expect(receivedSignal).toBeInstanceOf(AbortSignal);
    expect(receivedSignal?.aborted).toBe(true);
    expect(body).toContain('"type":"error"');
    expect(body).toContain("Request cancelled by user.");
  });
});

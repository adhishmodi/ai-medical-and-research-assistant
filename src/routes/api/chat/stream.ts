import { createFileRoute } from "@tanstack/react-router";
import {
  MAX_QUESTION_LENGTH,
  runAssistantPipeline,
  sanitizeHistory,
  type StreamEvent,
} from "@/lib/assistant-core.server";
import type { RagRetrievalOptions } from "@/lib/rag/pipeline";

function parseRagOptions(raw: unknown): RagRetrievalOptions | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const opts: RagRetrievalOptions = {};
  if (typeof r["topK"] === "number" && Number.isFinite(r["topK"])) opts.topK = r["topK"];
  if (typeof r["minSimilarity"] === "number" && Number.isFinite(r["minSimilarity"])) {
    opts.minSimilarity = r["minSimilarity"];
  }
  if (typeof r["maxPerSource"] === "number" && Number.isFinite(r["maxPerSource"])) {
    opts.maxPerSource = r["maxPerSource"];
  }
  if (r["sourceType"] === "pubmed" || r["sourceType"] === "guidance" || r["sourceType"] === "all") {
    opts.sourceType = r["sourceType"];
  }
  if (typeof r["organization"] === "string") opts.organization = r["organization"];
  if (typeof r["yearFrom"] === "string") opts.yearFrom = r["yearFrom"];
  if (typeof r["yearTo"] === "string") opts.yearTo = r["yearTo"];
  if (typeof r["studyType"] === "string") opts.studyType = r["studyType"];
  return opts;
}

export const Route = createFileRoute("/api/chat/stream")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: { question?: unknown; history?: unknown; ragOptions?: unknown };
        try {
          body = (await request.json()) as {
            question?: unknown;
            history?: unknown;
            ragOptions?: unknown;
          };
        } catch {
          return Response.json({ error: "Invalid JSON request body." }, { status: 400 });
        }

        const question = typeof body.question === "string" ? body.question : "";
        if (question.trim().length < 6) {
          return Response.json(
            { error: "Please enter a question of at least 6 characters." },
            { status: 400 },
          );
        }
        if (question.length > MAX_QUESTION_LENGTH) {
          return Response.json(
            { error: `Question must be ${MAX_QUESTION_LENGTH} characters or fewer.` },
            { status: 400 },
          );
        }

        const history = sanitizeHistory(body.history);
        const ragOptions = parseRagOptions(body.ragOptions);
        const encoder = new TextEncoder();

        const stream = new ReadableStream({
          async start(controller) {
            const send = (event: StreamEvent) => {
              try {
                controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
              } catch {
                // Client disconnected
              }
            };

            try {
              await runAssistantPipeline({
                question,
                history,
                ...(ragOptions ? { ragOptions } : {}),
                onEvent: send,
                signal: request.signal,
              });
            } catch (error) {
              const message =
                error instanceof Error ? error.message : "Unable to complete response stream.";
              send({ type: "error", message });
            } finally {
              try {
                controller.close();
              } catch {
                // Already closed
              }
            }
          },
        });

        return new Response(stream, {
          status: 200,
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
          },
        });
      },
    },
  },
});

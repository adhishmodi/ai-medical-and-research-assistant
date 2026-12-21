import { createServerFn } from "@tanstack/react-start";
import type { AssistantAnswer } from "@/data/mockResponses";
import {
  MAX_QUESTION_LENGTH,
  runAssistantPipeline,
  sanitizeHistory,
  type ConversationTurn,
  type FullAssistantResult,
} from "@/lib/assistant-core.server";
import type { RagRetrievalOptions } from "@/lib/rag/pipeline";

type AskAssistantRequest = {
  question?: unknown;
  history?: unknown;
  ragOptions?: unknown;
};

function isValidRagOptions(raw: unknown): raw is RagRetrievalOptions {
  return raw === undefined || (typeof raw === "object" && raw !== null);
}

function parseRequest(data: unknown): {
  question: string;
  history: ConversationTurn[];
  ragOptions?: RagRetrievalOptions;
} {
  if (typeof data !== "object" || data === null) {
    throw new Error("Invalid request payload.");
  }
  const req = data as AskAssistantRequest;
  if (
    typeof req.question !== "string" ||
    req.question.trim().length < 6 ||
    req.question.length > MAX_QUESTION_LENGTH
  ) {
    throw new Error("Invalid request payload.");
  }
  if (!isValidRagOptions(req.ragOptions)) {
    throw new Error("Invalid RAG options.");
  }
  return {
    question: req.question,
    history: sanitizeHistory(req.history),
    ...(req.ragOptions ? { ragOptions: req.ragOptions as RagRetrievalOptions } : {}),
  };
}

export const askAssistant = createServerFn({ method: "POST" })
  .validator((data: unknown) => parseRequest(data))
  .handler(async ({ data }): Promise<FullAssistantResult & AssistantAnswer> => {
    return runAssistantPipeline({
      question: data.question,
      history: data.history,
      ...(data.ragOptions ? { ragOptions: data.ragOptions } : {}),
    });
  });

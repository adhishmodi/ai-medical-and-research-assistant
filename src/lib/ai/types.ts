import type { AssistantAnswer } from "@/data/mockResponses";

export type AIProviderName = "gemini-primary" | "gemini-fast" | "openai" | "anthropic" | "groq";

export type AIProvider = {
  name: AIProviderName;
  label: string;
  supportsStreaming?: boolean;
  generate: (question: string, systemPrompt: string) => Promise<AssistantAnswer>;
  generateJson?: (question: string, systemPrompt: string) => Promise<unknown>;
  streamGenerate?: (
    question: string,
    systemPrompt: string,
    onDelta: (textChunk: string) => void,
    signal?: AbortSignal,
  ) => Promise<AssistantAnswer>;
};

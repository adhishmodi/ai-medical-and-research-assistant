import type { AssistantAnswer } from "@/data/mockResponses";
import type { AIProvider } from "./types";
import { fetchWithTimeout } from "@/lib/server-fetch";

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    const withoutFence = trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
    return withoutFence;
  }
  return trimmed;
}

async function callJsonProvider(
  url: string,
  headers: Record<string, string>,
  body: unknown,
  label: string,
): Promise<unknown> {
  const response = await fetchWithTimeout(
    url,
    {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify(body),
    },
    35000,
  );
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`${label} returned ${response.status}: ${detail.slice(0, 400)}`);
  }
  const payload = (await response.json()) as {
    output_text?: string;
    choices?: Array<{ message?: { content?: string } }>;
    content?: Array<{ text?: string }>;
  };
  const text =
    payload.output_text ??
    payload.choices?.[0]?.message?.content ??
    payload.content?.find((x) => x.text)?.text;
  if (!text) throw new Error(`${label} returned no text output.`);
  return JSON.parse(extractJsonObject(text));
}

function getEnv(name: string): string | undefined {
  const fromProcess = process.env[name]?.trim();
  if (fromProcess) return fromProcess;
  return undefined;
}

async function callGeminiInteraction(
  apiKey: string,
  model: string,
  question: string,
  systemPrompt: string,
  responseSchema: unknown,
): Promise<unknown> {
  const response = await fetchWithTimeout(
    "https://generativelanguage.googleapis.com/v1beta/interactions",
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
        "User-Agent": "aistudio-build",
      },
      body: JSON.stringify({
        model,
        input: question,
        system_instruction: systemPrompt,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: responseSchema,
        },
      }),
    },
    45000,
  );
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Gemini ${model} returned ${response.status}: ${detail.slice(0, 400)}`);
  }
  const payload = (await response.json()) as {
    status?: string;
    output_text?: string;
    steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
  };
  if (payload.status && payload.status !== "completed") {
    throw new Error(`Gemini ${model} interaction status: ${payload.status}`);
  }
  const text =
    payload.output_text ??
    payload.steps
      ?.filter((s) => s.type === "model_output")
      .flatMap((s) => s.content ?? [])
      .find((x) => x.type === "text")?.text;
  if (!text) throw new Error(`Gemini ${model} returned no text output.`);
  return JSON.parse(extractJsonObject(text));
}

async function streamGeminiInteraction(
  apiKey: string,
  model: string,
  question: string,
  systemPrompt: string,
  responseSchema: unknown,
  onDelta: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<unknown> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 50000);
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
        "User-Agent": "aistudio-build",
      },
      body: JSON.stringify({
        model,
        input: question,
        system_instruction: systemPrompt,
        store: false,
        stream: true,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: responseSchema,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok || !response.body) {
      const detail = await response.text().catch(() => "");
      throw new Error(
        `Gemini stream ${model} returned ${response.status}: ${detail.slice(0, 400)}`,
      );
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullText = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const dataStr = trimmed.slice(5).trim();
        if (!dataStr || dataStr === "[DONE]") continue;
        try {
          const event = JSON.parse(dataStr) as {
            event_type?: string;
            delta?: { type?: string; text?: string };
            interaction?: { output_text?: string };
            error?: { message?: string };
          };
          if (event.error?.message) {
            throw new Error(`Gemini stream error: ${event.error.message}`);
          }
          if (
            event.event_type === "step.delta" &&
            event.delta?.type === "text" &&
            event.delta.text
          ) {
            fullText += event.delta.text;
            onDelta(event.delta.text);
          } else if (
            event.event_type === "interaction.completed" &&
            !fullText &&
            event.interaction?.output_text
          ) {
            fullText = event.interaction.output_text;
            onDelta(fullText);
          }
        } catch (err) {
          if (err instanceof Error && err.message.startsWith("Gemini stream error:")) {
            throw err;
          }
        }
      }
    }

    if (!fullText.trim()) {
      throw new Error(`Gemini stream ${model} returned empty output.`);
    }
    return JSON.parse(extractJsonObject(fullText));
  } finally {
    clearTimeout(timeout);
  }
}

export function getOptionalProviders(responseSchema: unknown): AIProvider[] {
  const providers: AIProvider[] = [];
  const geminiKey = getEnv("GEMINI_API_KEY");
  const openaiKey = getEnv("OPENAI_API_KEY");
  const anthropicKey = getEnv("ANTHROPIC_API_KEY");
  const groqKey = getEnv("GROQ_API_KEY");

  if (geminiKey) {
    const primaryModel = getEnv("GEMINI_MODEL") || "gemini-helium";
    const fallbackModel = getEnv("GEMINI_FALLBACK_MODEL") || "gemini-3.5-flash-lite";

    providers.push({
      name: "gemini-primary",
      label: primaryModel,
      supportsStreaming: true,
      generate: (q, s) =>
        callGeminiInteraction(
          geminiKey,
          primaryModel,
          q,
          s,
          responseSchema,
        ) as Promise<AssistantAnswer>,
      generateJson: (q, s) => callGeminiInteraction(geminiKey, primaryModel, q, s, responseSchema),
      streamGenerate: (q, s, onDelta, signal) =>
        streamGeminiInteraction(
          geminiKey,
          primaryModel,
          q,
          s,
          responseSchema,
          onDelta,
          signal,
        ) as Promise<AssistantAnswer>,
    });

    if (fallbackModel !== primaryModel) {
      providers.push({
        name: "gemini-fast",
        label: fallbackModel,
        supportsStreaming: true,
        generate: (q, s) =>
          callGeminiInteraction(
            geminiKey,
            fallbackModel,
            q,
            s,
            responseSchema,
          ) as Promise<AssistantAnswer>,
        generateJson: (q, s) =>
          callGeminiInteraction(geminiKey, fallbackModel, q, s, responseSchema),
        streamGenerate: (q, s, onDelta, signal) =>
          streamGeminiInteraction(
            geminiKey,
            fallbackModel,
            q,
            s,
            responseSchema,
            onDelta,
            signal,
          ) as Promise<AssistantAnswer>,
      });
    }
  }

  if (openaiKey) {
    providers.push({
      name: "openai",
      label: getEnv("OPENAI_MODEL") || "gpt-5-mini",
      generate: (question, systemPrompt) =>
        callJsonProvider(
          "https://api.openai.com/v1/responses",
          { authorization: `Bearer ${openaiKey}` },
          {
            model: getEnv("OPENAI_MODEL") || "gpt-5-mini",
            instructions: systemPrompt,
            input: question,
            text: { format: { type: "json_object" } },
          },
          "OpenAI",
        ) as Promise<AssistantAnswer>,
      generateJson: (question, systemPrompt) =>
        callJsonProvider(
          "https://api.openai.com/v1/responses",
          { authorization: `Bearer ${openaiKey}` },
          {
            model: getEnv("OPENAI_MODEL") || "gpt-5-mini",
            instructions: systemPrompt,
            input: question,
            text: { format: { type: "json_object" } },
          },
          "OpenAI",
        ),
    });
  }

  if (anthropicKey) {
    const runAnthropic = async (question: string, systemPrompt: string) => {
      const response = await fetchWithTimeout(
        "https://api.anthropic.com/v1/messages",
        {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-api-key": anthropicKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: getEnv("ANTHROPIC_MODEL") || "claude-sonnet-4-5",
            max_tokens: 4096,
            system: systemPrompt,
            messages: [{ role: "user", content: question }],
          }),
        },
        35000,
      );
      if (!response.ok) {
        const detail = await response.text().catch(() => "");
        throw new Error(`Anthropic returned ${response.status}: ${detail.slice(0, 400)}`);
      }
      const payload = (await response.json()) as { content?: Array<{ text?: string }> };
      const text = payload.content?.find((x) => x.text)?.text;
      if (!text) throw new Error("Anthropic returned no text output.");
      return JSON.parse(extractJsonObject(text));
    };

    providers.push({
      name: "anthropic",
      label: getEnv("ANTHROPIC_MODEL") || "claude-sonnet-4-5",
      generate: (q, s) => runAnthropic(q, s) as Promise<AssistantAnswer>,
      generateJson: runAnthropic,
    });
  }

  if (groqKey) {
    const runGroq = (question: string, systemPrompt: string) =>
      callJsonProvider(
        "https://api.groq.com/openai/v1/chat/completions",
        { authorization: `Bearer ${groqKey}` },
        {
          model: getEnv("GROQ_MODEL") || "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: question },
          ],
          response_format: { type: "json_object" },
        },
        "Groq",
      );

    providers.push({
      name: "groq",
      label: getEnv("GROQ_MODEL") || "llama-3.3-70b-versatile",
      generate: (q, s) => runGroq(q, s) as Promise<AssistantAnswer>,
      generateJson: runGroq,
    });
  }

  return providers;
}

export function getConfiguredProviderNames(): string[] {
  const names: string[] = [];
  if (getEnv("GEMINI_API_KEY")) {
    names.push(`Gemini (${getEnv("GEMINI_MODEL") || "gemini-helium"})`);
  }
  if (getEnv("OPENAI_API_KEY")) names.push("OpenAI");
  if (getEnv("ANTHROPIC_API_KEY")) names.push("Anthropic");
  if (getEnv("GROQ_API_KEY")) names.push("Groq");
  return names;
}

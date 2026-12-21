import { afterEach, describe, expect, it } from "vitest";
import { getConfiguredProviderNames, getOptionalProviders } from "./providers.server";

const ENV_KEYS = [
  "GEMINI_API_KEY",
  "GEMINI_MODEL",
  "GEMINI_FALLBACK_MODEL",
  "OPENAI_API_KEY",
  "OPENAI_MODEL",
  "ANTHROPIC_API_KEY",
  "ANTHROPIC_MODEL",
  "GROQ_API_KEY",
  "GROQ_MODEL",
] as const;

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  for (const key of ENV_KEYS) delete process.env[key];
});

describe("AI provider configuration", () => {
  it("returns no providers when no server-side provider keys are configured", () => {
    for (const key of ENV_KEYS) delete process.env[key];

    expect(getOptionalProviders({})).toEqual([]);
    expect(getConfiguredProviderNames()).toEqual([]);
  });

  it("selects configured providers in deterministic order and applies model overrides", () => {
    process.env["GEMINI_API_KEY"] = "synthetic-gemini-key";
    process.env["GEMINI_MODEL"] = "gemini-test-primary";
    process.env["GEMINI_FALLBACK_MODEL"] = "gemini-test-fallback";
    process.env["OPENAI_API_KEY"] = "synthetic-openai-key";
    process.env["OPENAI_MODEL"] = "gpt-test-model";
    process.env["ANTHROPIC_API_KEY"] = "synthetic-anthropic-key";
    process.env["ANTHROPIC_MODEL"] = "claude-test-model";
    process.env["GROQ_API_KEY"] = "synthetic-groq-key";
    process.env["GROQ_MODEL"] = "llama-test-model";

    const providers = getOptionalProviders({});
    expect(providers.map((provider) => provider.name)).toEqual([
      "gemini-primary",
      "gemini-fast",
      "openai",
      "anthropic",
      "groq",
    ]);
    expect(providers.map((provider) => provider.label)).toEqual([
      "gemini-test-primary",
      "gemini-test-fallback",
      "gpt-test-model",
      "claude-test-model",
      "llama-test-model",
    ]);
    expect(getConfiguredProviderNames()).toEqual([
      "Gemini (gemini-test-primary)",
      "OpenAI",
      "Anthropic",
      "Groq",
    ]);
  });

  it("uses default model labels and avoids blank/whitespace credentials", () => {
    process.env["GEMINI_API_KEY"] = "   ";
    process.env["OPENAI_API_KEY"] = "";
    process.env["ANTHROPIC_API_KEY"] = "  ";
    process.env["GROQ_API_KEY"] = undefined;

    expect(getOptionalProviders({})).toEqual([]);
    expect(getConfiguredProviderNames()).toEqual([]);

    process.env["GEMINI_API_KEY"] = "synthetic-key";
    const providers = getOptionalProviders({});
    expect(providers.map((provider) => provider.label)).toEqual([
      "gemini-helium",
      "gemini-3.5-flash-lite",
    ]);
  });
});

# Backend — AI Medical & Research Assistant

## Request flow

```text
Frontend
   |
   | askAssistant({ data: { question } })
   v
TanStack Start server function
   |
   +--> Query router
   |      +--> general medical
   |      +--> research
   |      +--> medication
   |      +--> urgent safety
   |      +--> non-medical
   |
   +--> PubMed retrieval
   +--> WHO / MedlinePlus retrieval
   +--> Optional Supabase pgvector RAG
   +--> AI provider chain
   |      +--> Gemini
   |      +--> OpenAI
   |      +--> Anthropic
   |      +--> Groq
   |
   +--> Structured response validation
   +--> Retrieved-source grounding
   |
   v
Frontend AnswerPanel / ResearchReport
```

## Environment variables

Copy `.env.example` to `.env`. All credentials are server-only. Never prefix secrets with `VITE_`, commit real values, print them in logs, or expose them to browser code.

| Variable | Required? | Purpose and behavior |
|---|---|---|
| `GEMINI_API_KEY` | Required for live Gemini generation and embeddings | Enables the primary Gemini provider and Gemini embedding API. Without a configured AI provider, the assistant can use its curated educational fallback; RAG embedding operations cannot run. |
| `OPENAI_API_KEY` | Optional | Enables OpenAI as an additional AI provider. |
| `OPENAI_MODEL` | Optional | Overrides the default OpenAI model when the OpenAI key is configured. |
| `ANTHROPIC_API_KEY` | Optional | Enables Anthropic as an additional AI provider. |
| `ANTHROPIC_MODEL` | Optional | Overrides the default Anthropic model. |
| `GROQ_API_KEY` | Optional | Enables Groq as an additional AI provider. |
| `GROQ_MODEL` | Optional | Overrides the default Groq model. |
| `GEMINI_MODEL` | Optional | Overrides the primary Gemini model. |
| `GEMINI_FALLBACK_MODEL` | Optional | Overrides the secondary Gemini model. |
| `SUPABASE_URL` | Required only when enabling persistent pgvector RAG | Supabase project URL used by the server-side data client. |
| `SUPABASE_SECRET_KEY` | Required only when enabling persistent pgvector RAG | Privileged server-side Supabase key. Never expose it to the browser. |
| `GEMINI_EMBEDDING_MODEL` | Optional; default `gemini-embedding-001` | RAG embedding model. Current pgvector integration requires this exact model. |
| `GEMINI_EMBEDDING_DIMENSIONS` | Optional; default `768` | Embedding vector dimension. Must remain 768 to match the database schema. |
| `RAG_TOP_K` | Optional | Default retrieval count override; invalid/non-positive values are ignored by the retrieval options normalization. |
| `RAG_MIN_SIMILARITY` | Optional | Similarity threshold override; only finite values from 0 through 1 are accepted. |
| `AUTH_TOKEN_SECRET` | Strongly recommended in production | HMAC signing secret for session tokens. Configure a stable random value of at least 16 characters; if absent/too short, the process generates an in-memory fallback, which can invalidate sessions across restarts or instances. |
| `ADMIN_BOOTSTRAP_PASSCODE` | Optional; required only for passcode-protected first-admin claim | One-time bootstrap passcode for the first administrator claim. Keep private and rotate/remove it after bootstrap according to the deployment procedure. |

### Health/readiness behavior

`GET /api/health` reports configuration status without returning secret values. Its current readiness calculation requires Gemini, Supabase and valid RAG embedding configuration to all be configured. Therefore, a deployment without Supabase may still run the assistant with non-RAG evidence retrieval but report `not_ready` from this endpoint. This is the current implementation behavior and should be reviewed separately if the team wants readiness to reflect only critical application dependencies.

### Local development

Use Bun, matching the committed lockfile and CI:

```bash
bun install --frozen-lockfile
bun run dev
```

## Response contract

```ts
{
  topic: string;
  summary: string;
  keyInformation: string[];
  considerations: string[];
  whenToSeekCare: string[];
  sources: Array<{
    title: string;
    organization: string;
    description: string;
    url?: string;
    category?: "research" | "guidance";
    publicationYear?: string;
    studyType?: string;
    evidenceLevel?: "high" | "moderate" | "limited" | "not_applicable";
    relevance?: number;
  }>;
}
```

## RAG behavior

RAG is optional at runtime. When configured, semantic retrieval uses Gemini embeddings and Supabase pgvector. Live PubMed/WHO/MedlinePlus retrieval remains the authoritative source path; RAG is additional semantic context, not a replacement for source retrieval.

## Health endpoint

GET /api/health reports whether required server configuration is present without returning secret values.

## Verification

```bash
bun run lint
bun run test
bun run build
```

For a live smoke test, ask a non-personal medical research question and verify that the response contains retrieved sources, a safety notice, and no client-exposed API keys.

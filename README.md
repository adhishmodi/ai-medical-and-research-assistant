# AI Medical & Research Assistant

An educational full-stack web application for exploring medical and biomedical questions with evidence-aware AI responses.

> **Educational use only.** The application does not diagnose conditions, interpret personal test results, or prescribe/change medication. It is not a substitute for professional medical care.

## Project documentation

- [CP2 Implementation & Testing Plan](docs/CP2_IMPLEMENTATION_PLAN.md) — phased engineering roadmap, module ownership, integration, test strategy, acceptance scenarios and release gates.
- [CP1 SRS Engineering Baseline](docs/CP1_SRS_BASELINE.md) — concise requirements/scope baseline derived from the CP1 SRS for CP2 traceability. The original signed SRS PDF remains the authoritative source document.
- [CP2 UI Feature Plan](docs/CP2_UI_FEATURE_PLAN.md) — UI-first feature scope and Google AI Studio instructions; use this as the frontend planning source.
- [Evidence Intelligence Architecture & Improvement Roadmap](docs/improvements/EVIDENCE_INTELLIGENCE_ARCHITECTURE.md) — planned multi-source evidence retrieval, hybrid ranking, study extraction, evidence synthesis, claim-level citation verification, evaluation and phased implementation.
- [Evidence Intelligence Phase 0 Baseline & Contracts](docs/improvements/PHASE_0_BASELINE_AND_CONTRACTS.md) — repository baseline, current module inventory, normalized evidence contracts, 50-question retrieval benchmark and Phase 0 exit criteria.
- [Evidence Intelligence Phase 1 Source Adapters & Diversity](docs/improvements/PHASE_1_SOURCE_ADAPTERS_AND_DIVERSITY.md) — shared source adapters, Europe PMC integration, license-aware PMC access, deduplication, source diagnostics and Phase 1 exit criteria.
- [Evidence Intelligence Phase 2 Query Expansion & Hybrid Retrieval](docs/improvements/PHASE_2_QUERY_EXPANSION_AND_HYBRID_RETRIEVAL.md) — question-aware query planning, conservative synonym expansion, source-specific searches, BM25-style lexical ranking, semantic/metadata fusion and ranking evaluation helpers.
- [Evidence Intelligence Phase 3 Structured Extraction & Study Comparison](docs/improvements/PHASE_3_STRUCTURED_EXTRACTION_AND_STUDY_COMPARISON.md) — provenance-preserving passages, conservative study/outcome extraction, side-by-side comparison and potential outcome-direction disagreement flags.
- [Evidence Intelligence Phase 4 Evidence-First Generation & Claim-Level Citations](docs/improvements/PHASE_4_EVIDENCE_FIRST_GENERATION_AND_CLAIM_CITATIONS.md) — bounded passage-based generation context, deterministic claim-to-passage traceability checks and transparent citation status in assistant responses.
- [Evidence Intelligence Phase 5 Evaluation & Quality Measurement](docs/improvements/PHASE_5_EVALUATION_AND_QUALITY_MEASUREMENT.md) — human-reviewed retrieval relevance, claim-support and citation metrics, annotation templates and evaluation protocol.
- [Evidence Intelligence Phase 6 Source Reliability & Operational Resilience](docs/improvements/PHASE_6_SOURCE_RELIABILITY_AND_OPERATIONAL_RESILIENCE.md) — per-source circuit breaking, failure isolation, recovery and safe retrieval diagnostics.
- [Consensus-Level Improvement Roadmap](docs/improvements/CONSENSUS_LEVEL_IMPROVEMENT_ROADMAP.md) — strategic Phases 7–13 roadmap, evaluation principles and phase gates.
- [Evidence Intelligence Phase 7](docs/improvements/PHASE_7_RESEARCH_BENCHMARKING_AND_VALIDATION.md) — research benchmark freeze, retrieval capture, human review, metrics and baseline acceptance criteria.
- [Testing Workspace](testing/README.md) — test strategy, planned test cases, execution evidence log and defect template.

## Current architecture

```text
Browser
  │
  ▼
TanStack Start server function
  │
  ├─ Query router
  │    ├─ general medical
  │    ├─ research
  │    ├─ medication
  │    ├─ urgent safety
  │    └─ non-medical
  ├─ PubMed retrieval
  ├─ WHO + MedlinePlus retrieval
  ├─ Optional Supabase pgvector RAG
  ├─ Server-side AI provider chain
  │    ├─ Gemini
  │    ├─ OpenAI
  │    ├─ Anthropic
  │    └─ Groq
  └─ Structured response validation + grounded sources
```

The browser never receives server-side API keys. AI-generated citation URLs are not treated as verified: displayed sources come from application retrieval or the curated offline fallback.

## Tech stack

- TanStack Start + TanStack Router
- React 19 + TypeScript
- Vite + Nitro
- Tailwind CSS v4
- Radix/shadcn-style UI components
- PubMed / NCBI retrieval
- WHO and MedlinePlus retrieval
- Gemini structured generation and embeddings
- Optional Supabase PostgreSQL + pgvector
- Vitest + ESLint + Prettier
- Vercel-compatible Nitro deployment

## Project structure

```text
src/
├─ components/                 # UI and evidence/report presentation
├─ data/mockResponses.ts      # Curated offline fallback + response types
├─ lib/
│  ├─ ai/providers.server.ts   # AI provider chain
│  ├─ assistant-core.server.ts # Main assistant pipeline and safety/grounding logic
│  ├─ pubmed.server.ts         # PubMed retrieval
│  ├─ trusted-sources.server.ts# WHO / MedlinePlus retrieval
│  ├─ query-router.server.ts   # Query classification
│  └─ rag/                     # Embedding, chunking and pgvector retrieval
├─ routes/
│  ├─ __root.tsx
│  ├─ index.tsx
│  └─ api/health.ts            # Backend readiness endpoint
├─ router.tsx
├─ server.ts
└─ start.ts

supabase/migrations/           # pgvector schema + similarity RPC
vite.config.ts                 # TanStack Start + Nitro + Tailwind + React
vercel.json                    # Vercel framework declaration
```

## Package manager and runtime

- Package manager: **Bun**, using the committed `bun.lock`.
- CI installs dependencies with `bun install --frozen-lockfile`.
- Node.js 24 is used by CI and is configured for the Vercel project.

Install Bun using the [official Bun installation instructions](https://bun.sh/docs/installation), then run:

```bash
git clone https://github.com/adhishmodi/ai-medical-and-research-assistant.git
cd ai-medical-and-research-assistant
bun install --frozen-lockfile
```

Create a local environment file:

```bash
cp .env.example .env
```

For live Gemini generation, configure `GEMINI_API_KEY`. For persistent RAG, also configure the Supabase values below. The health endpoint requires the core Gemini configuration for AI readiness. Supabase/pgvector and compatible embedding settings are optional RAG capabilities: their status is reported, but their absence does not make the core assistant unready. See [BACKEND.md](BACKEND.md) for the full variable matrix and session-secret guidance.

```env
GEMINI_API_KEY=your_server_side_key
AUTH_TOKEN_SECRET=your_stable_random_secret_at_least_16_characters
```

For RAG, also configure:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SECRET_KEY=your-server-side-secret-key
```

Optional provider keys, RAG tuning settings, administrator bootstrap configuration and all other supported variables are listed in `.env.example`. Keep all secrets server-side; never use a `VITE_` prefix for credentials.

Start development:

```bash
bun run dev
```

Quality checks:

```bash
bun run lint
bun run test
bun run build
```

The build script performs both the Vite production build and a strict TypeScript check.

## Backend health

Once running, the readiness endpoint is:

```text
GET /api/health
```

It reports configuration status without exposing secret values. The core assistant returns HTTP 200 when the required Gemini configuration is present. Missing Gemini configuration returns HTTP 503. Missing or invalid optional Supabase/RAG configuration is reported in the payload but does not block the non-RAG assistant path.

## RAG

The Supabase migration creates:

- medical_documents
- medical_chunks
- pgvector HNSW indexing
- match_medical_chunks cosine-similarity RPC

Embeddings use gemini-embedding-001 with 768 dimensions by default. The server uses the secret Supabase key and keeps the RAG tables protected by RLS.

## Safety and grounding

The server:
- validates and normalizes incoming questions;
- routes urgent and medication queries through safety-focused instructions;
- retrieves authoritative sources before generation;
- distinguishes research evidence from health guidance;
- validates the model response shape;
- never exposes model-generated URLs as verified citations;
- falls back to curated educational responses if no AI provider is available.

This is an educational research assistant, not a clinical decision system.

## Deployment

The project is configured for Vercel/TanStack Start through Nitro. Add server-side environment variables in the hosting provider.

See [BACKEND.md](BACKEND.md) for the backend contract and environment details.

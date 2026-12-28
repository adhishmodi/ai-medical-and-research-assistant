# Evidence Intelligence — Phase 0: Baseline, Contracts & Benchmark

**Parent architecture:** [Evidence Intelligence Architecture & Improvement Roadmap](./EVIDENCE_INTELLIGENCE_ARCHITECTURE.md)  
**Phase:** 0 — Repository and environment baseline  
**Status:** Implemented; automated CI verification pending for this commit set  
**Date:** 2026-12-28  
**Scope:** Baseline audit, normalized contracts, benchmark fixture and readiness for Phase 1

---

## 1. Objective

Establish a reproducible engineering baseline before introducing additional evidence providers. Phase 0 must make the current system, its existing tests, source/data boundaries and compatibility requirements explicit. It must also create stable evidence contracts and a fixed question set that later phases can use to compare retrieval changes.

Phase 0 does **not** add external source adapters, change live retrieval behavior, modify the public assistant response schema, or introduce database migrations.

## 2. Phase 0 execution plan

| Step | Planned activity | Deliverable | Acceptance condition |
|---|---|---|---|
| 0.1 | Inspect repository structure, default branch, scripts, lockfile, CI, environment template, retrieval modules, RAG modules and migrations. | Current-state inventory | Every baseline component and its role is recorded. |
| 0.2 | Capture the latest available CI baseline and identify test inventory. | Baseline quality status | Lint, tests, build and type-check status are traceable to a commit. |
| 0.3 | Review current data boundaries and compatibility requirements. | Contract decision | New evidence types do not break existing `AssistantAnswer` or source types. |
| 0.4 | Define normalized source, passage, extraction, claim, query-plan and adapter-result contracts. | `src/lib/evidence/types.ts` | Contracts retain stable identifiers and provenance; optional data remains optional. |
| 0.5 | Establish a fixed 50-question retrieval benchmark across nine question categories. | `src/lib/evidence/benchmark.ts` | IDs are unique/stable and fixtures are deterministic and synthetic. |
| 0.6 | Add deterministic tests for benchmark integrity and update stale testing documentation. | Benchmark tests + testing docs | Test verifies fixture count, uniqueness, category coverage and required fields. |
| 0.7 | Run CI on the resulting commit set and record the outcome. | GitHub Actions evidence | All automated checks pass, or failures are documented with owners and follow-up. |

## 3. Repository baseline findings

### 3.1 Runtime and tooling

| Area | Observed repository baseline |
|---|---|
| Package manager | Bun; committed `bun.lock` |
| Runtime in CI | Node.js 24 + Bun |
| Frontend/server framework | React 19 + TanStack Start/Router |
| Build tool/runtime | Vite + Nitro |
| Language | TypeScript, strict compiler options |
| Styling/UI | Tailwind CSS v4 and Radix/shadcn-style components |
| AI providers | Server-side provider chain; Gemini, OpenAI, Anthropic and Groq when configured |
| Research retrieval | PubMed / NCBI |
| Trusted guidance | WHO and MedlinePlus |
| Vector retrieval | Optional Supabase PostgreSQL + pgvector |
| Automated testing | Vitest |
| Static quality | ESLint |
| Production verification | Vite production build + `tsc --noEmit` |
| CI | `.github/workflows/ci.yml`; install, lint, test, production build/type-check |

### 3.2 Relevant existing modules

- `src/lib/assistant-core.server.ts` — request orchestration, query routing, source retrieval, optional RAG context, AI generation, response validation and source attachment.
- `src/lib/pubmed.server.ts` — NCBI E-utilities PubMed search and abstract/metadata parsing.
- `src/lib/trusted-sources.server.ts` — WHO and MedlinePlus guidance retrieval and relevance filtering.
- `src/lib/rag/pipeline.ts` — RAG option normalization, similarity threshold, metadata filtering, duplicate removal, per-source cap and context budgeting.
- `src/lib/rag/index.server.ts` — ingestion of retrieved PubMed abstracts and trusted guidance, embeddings and semantic retrieval.
- `src/lib/rag/supabase.server.ts` — server-side Supabase REST and pgvector RPC operations.
- `src/lib/ai/providers.server.ts` — AI provider abstraction.
- `src/lib/citations.ts` — citation URL validation.
- `src/lib/query-router.server.ts` — medical/research/medication/urgent/non-medical routing.
- `src/lib/safety.server.ts` — urgent and medication guardrails.

### 3.3 Existing persistence

The repository contains two Supabase migrations:

- `202609290001_phase8_rag.sql` — RAG document/chunk storage and vector search.
- `202612210001_cp2_platform.sql` — CP2 platform tables and policies.

No Phase 0 database migration is required. New evidence persistence should be designed only after Phase 1 source-adapter contracts and the Phase 2 retrieval flow are approved.

### 3.4 Test inventory correction

A recursive Git tree inventory on 2026-12-28 found **24 Vitest test files**. The prior `testing/README.md` statement that the repository had nine test files was stale; it has been corrected.

The test inventory covers AI providers, assistant orchestration, citations, health/readiness, platform auth/documents, PubMed, query routing, RAG chunking/embeddings/pipeline/Supabase, relevance, safety, trusted sources and API route contracts.

### 3.5 Environment and security baseline

- `.env.example` exists and documents configuration names.
- `BACKEND.md` documents server-side environment variables and health/readiness behavior.
- Existing CI uses the committed lockfile and does not require production secrets for lint, unit tests or build.
- Supabase RAG is optional; missing RAG configuration should not prevent the non-RAG assistant path from operating.
- API keys and privileged Supabase credentials must remain server-side.
- Phase 0 did not read, copy, or change any secret values.
- No new environment variables were introduced.

## 4. Baseline CI evidence

### 4.1 Previous baseline run

The latest completed CI run inspected before Phase 0 code changes was:

- **Workflow:** CI
- **Run:** [52330687119](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52330687119)
- **Commit:** `6e18fcd7d1aaf9b0a05e4de430f63564937d4aef`
- **Result:** Success
- **Verified steps:** frozen-lockfile install, ESLint, Vitest, Vite production build and TypeScript type-check.

The run summary confirms all four quality steps succeeded. The run's compact API summary does not expose the exact test count. The latest detailed test output already recorded in `testing/TEST_EXECUTION_LOG.md` is from 2026-12-26: 24 test files and 91 tests passed on commit `0bba5f83d60a1665596b2a4eafd9204872fd07ac`. This historical count must not be assumed to be the exact count after Phase 0 additions.

### 4.2 Phase 0 verification

The new contracts and benchmark tests are committed after the baseline run above. The follow-up CI run must be checked before declaring automated verification complete. Do not mark a test as passed based only on its existence.

| Check | Status before Phase 0 additions | Phase 0 follow-up |
|---|---|---|
| Frozen-lockfile dependency install | PASS — previous CI | PENDING |
| ESLint | PASS — previous CI | PENDING |
| Vitest | PASS — previous CI | PENDING |
| Production build | PASS — previous CI | PENDING |
| TypeScript `tsc --noEmit` | PASS — previous CI | PENDING |
| Live deployment smoke test | Not run in Phase 0 | Not required for contract-only changes |
| Production Supabase migration | Not run | Not required; no migration added |

## 5. Normalized evidence contracts implemented

Added `src/lib/evidence/types.ts`.

The contract includes:

- `EvidenceSourceType` — research article, systematic review, trial registry, guideline, patient guidance, regulatory label and scholarly metadata.
- `EvidenceRecord` — normalized source metadata, stable identifiers (PMID, PMCID, DOI, NCT ID), canonical URL, full-text access/licence metadata, retrieval provenance and optional ranking signals.
- `EvidencePassage` — passage text, evidence relationship, location and content hash for provenance checks.
- `ExtractedStudyEvidence` and `ExtractedOutcome` — structured study characteristics, outcomes, limitations and extraction basis.
- `AnswerClaim` — claim text, claim type, evidence/passage links and verification state.
- `EvidenceQueryPlan` — original question, question type, optional PICO, source-specific queries and constraints.
- `SourceAdapterResult` — normalized adapter records, status, timing and optional error code.

### Contract decisions

1. Stable source identifiers are preserved independently of internal IDs.
2. Missing metadata is represented as absent/unknown; it must not be guessed.
3. Full-text access and licence status are explicit.
4. Extraction records state whether their basis is an abstract, full text, registry or guideline.
5. Claim references point to evidence and passage IDs rather than model-generated URLs.
6. Ranking signals are separate optional fields so ranking weights can be evaluated and changed.
7. The existing public `AssistantAnswer` response remains unchanged in Phase 0.
8. These are internal TypeScript contracts only; no live adapter or database code consumes them yet.

## 6. Retrieval benchmark implemented

Added `src/lib/evidence/benchmark.ts` with 50 stable synthetic questions.

| Category | Case IDs | Count |
|---|---|---:|
| Intervention | EIA-001–EIA-012 | 12 |
| Etiology and prevalence | EIA-013–EIA-018 | 6 |
| Diagnosis education | EIA-019–EIA-024 | 6 |
| Medication information | EIA-025–EIA-030 | 6 |
| Guidelines and public health | EIA-031–EIA-036 | 6 |
| Trial registry | EIA-037–EIA-040 | 4 |
| Conflicting evidence | EIA-041–EIA-044 | 4 |
| Sparse evidence | EIA-045–EIA-047 | 3 |
| Retrieval edge cases | EIA-048–EIA-050 | 3 |
| **Total** | **EIA-001–EIA-050** | **50** |

The fixtures include expected source-type categories and evaluator notes. They intentionally do **not** contain fabricated gold-standard article IDs or relevance labels.

### Benchmark limitations

- Expected source types are guidance for evaluation, not proof that a source currently contains a relevant result.
- Human reviewers must judge candidate records and assign graded relevance labels before Precision@k, Recall@k or nDCG@k can be calculated.
- Claims and citations need a separate human-reviewed support dataset.
- No live API calls are made by the fixture module or its unit test.
- The benchmark contains synthetic research questions only; it contains no patient records or personal health information.

Added `src/lib/evidence/benchmark.test.ts` to verify 50 cases, unique sequential IDs, category coverage and required fixture fields.

## 7. Compatibility and implementation boundaries

Phase 0 deliberately makes no changes to:

- `src/lib/assistant-core.server.ts` orchestration or prompt behavior.
- PubMed, WHO or MedlinePlus live retrieval.
- Existing RAG ingestion, embeddings, similarity RPC or Supabase schema.
- AI provider selection or environment variables.
- Existing frontend answer/source components.
- Existing public response schema.
- Production deployment configuration.

This keeps the baseline change low-risk and gives Phase 1 a clean starting point.

## 8. Risks and follow-up decisions

| Risk / open item | Treatment |
|---|---|
| No human-judged relevance labels yet | Create and review labels before reporting ranking metrics in Phase 2. |
| Existing RAG corpus contains only indexed PubMed/guidance material | Phase 1 adds complementary source adapters; Phase 2 improves retrieval. |
| Abstract-only evidence may omit important study details | Track extraction basis and disclose full-text unavailability. |
| Existing response schema is not claim-level | Preserve compatibility now; add an internal claim-aware generation contract in later phases. |
| CI test count may change as tests are added | Use the actual GitHub Actions output for each commit. |
| External APIs can fail or change | Phase 1 requires adapter timeouts, bounded retries and per-source failure isolation. |
| Branch protection is not enabled on `main` in the inspected branch metadata | Team may enable required CI checks as a repository governance improvement; not changed in Phase 0. |

## 9. Phase 0 deliverables checklist

- [x] Repository and source-module inventory.
- [x] Runtime, scripts, lockfile and CI workflow documented.
- [x] Supabase migration inventory recorded.
- [x] Existing test inventory verified and stale count corrected.
- [x] Normalized evidence TypeScript contracts added.
- [x] 50-question synthetic retrieval benchmark added.
- [x] Deterministic benchmark integrity tests added.
- [x] Follow-up CI verified on the Phase 1 integration commit; run 52335367369 passed lint, 28 test files / 115 tests, production build and TypeScript checks.
- [ ] Human-reviewed benchmark relevance labels — intentionally deferred until the source retrieval baseline is available.

## 10. Phase 0 exit gate

Phase 0 is ready to hand off when:

1. The new contract and benchmark test files pass CI.
2. Lint and production build/type-check remain green.
3. The benchmark fixture is available to Phase 2 retrieval evaluation.
4. Existing live retrieval and response contracts remain unchanged.
5. The next phase can add a source adapter without redefining evidence provenance.

**Next phase:** Phase 1 — source-adapter interface, Europe PMC integration, PMC access/licence checks, normalized source mapping and cross-source deduplication. Phase 1 is implemented and CI-verified in [PHASE_1_SOURCE_ADAPTERS_AND_DIVERSITY.md](PHASE_1_SOURCE_ADAPTERS_AND_DIVERSITY.md).

---

## Change log

- 2026-12-28: Phase 0 repository audit completed; evidence contracts, 50-question benchmark and benchmark integrity tests added; testing inventory documentation corrected.

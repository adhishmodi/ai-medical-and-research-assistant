# Evidence Intelligence — Phase 2: Query Expansion and Hybrid Retrieval

**Status:** Implemented and CI-verified  
**Roadmap:** Phase 2 (P0) in [Evidence Intelligence Architecture](./EVIDENCE_INTELLIGENCE_ARCHITECTURE.md#12-implementation-roadmap)  
**Scope:** Query planning, source-specific query expansion, transparent candidate ranking and retrieval evaluation utilities. The existing public answer schema, UI source contract and database schema remain unchanged.

---

## 1. Detailed implementation plan

### 1.1 Objectives

1. Convert the user's retrieval question into a deterministic, typed evidence query plan.
2. Preserve the original wording while generating a small number of conservative synonym variants.
3. Extract PICO fields only when explicit language patterns are present; do not invent missing population, intervention, comparator or outcome fields.
4. Route original and expanded queries to appropriate enabled source adapters.
5. Improve candidate ordering with lexical BM25-style relevance, semantic RAG similarity where available, and question-type metadata fit.
6. Keep source diversity and explicit user date constraints during final selection.
7. Record individual ranking signals so ordering can be inspected and tested.
8. Provide Precision@k, Recall@k and nDCG@k utilities that require human relevance judgments.
9. Preserve deterministic fallback behavior when Supabase RAG is not configured or unavailable.
10. Avoid adding a cross-encoder, new secrets, a database migration or a breaking frontend/API change before benchmark evidence justifies it.

### 1.2 Planned implementation sequence

| Step | Planned work | Acceptance condition |
|---|---|---|
| 1 | Inspect Phase 1 adapter contracts, RAG similarity output, route classification and current evidence merge | Reuse existing interfaces and preserve source diagnostics |
| 2 | Add a deterministic query planner | Original question, question type, concepts, optional PICO and explicit date constraints are represented |
| 3 | Add conservative synonym expansion | Original query is always retained; only known, meaning-preserving synonyms are added |
| 4 | Execute source-specific query variants | Each adapter receives only its planned queries; one failed variant does not discard a successful variant |
| 5 | Add lexical ranking | BM25-style score uses title-weighted term frequency and inverse document frequency |
| 6 | Add hybrid score fusion | Lexical, RAG semantic and metadata scores are combined; missing semantic scores do not penalize non-RAG deployments |
| 7 | Apply final evidence budgets | Literature and guidance are independently capped using existing route limits |
| 8 | Add evaluation helpers and deterministic tests | Metrics can be calculated from supplied human labels; no synthetic gold labels are fabricated |
| 9 | Integrate with the assistant pipeline | Existing response schema, safety routing, fallback and citations remain compatible |
| 10 | Document and verify | Lint, tests, production build and TypeScript check pass in GitHub Actions |

### 1.3 Ranking strategy

The first release uses a transparent weighted baseline rather than a learned or opaque ranker:

- **Lexical:** BM25-style matching, with title terms weighted twice and abstract terms included.
- **Semantic:** maximum existing pgvector/RAG similarity per canonical source URL, when RAG is configured and available.
- **Metadata:** fit between the inferred question type and normalized evidence type.

When a semantic score is available:

[
S = 0.65L + 0.25V + 0.10M
]

When semantic retrieval is unavailable:

[
S = 0.85L + 0.15M
]

Here, (L) is normalized lexical relevance, (V) is semantic similarity, and (M) is question-type metadata fit. These are initial engineering weights, not clinical evidence-quality probabilities. They must be tuned against reviewed relevance labels in a later evaluation cycle.

### 1.4 Evaluation policy

The existing 50-question benchmark is a question fixture set, not a relevance-labelled dataset. Phase 2 therefore adds a metric calculator but does not report fabricated performance values.

Human reviewers must label candidate evidence for each benchmark question before the project reports Precision@k, Recall@k or nDCG@k. The metric helper returns no result when judgments are absent or contain no relevant records.

---

## 2. Implementation delivered

### 2.1 Deterministic query planning

Added `src/lib/evidence/query-planner.ts`.

The planner produces the existing `EvidenceQueryPlan` contract with:

- original normalized wording;
- question type (intervention, etiology, diagnosis education, prognosis, prevalence, medication information, guideline, trial status, general research or other);
- extracted search concepts;
- optional PICO fragments when recognizable patterns are explicitly present;
- source-specific query entries;
- explicit year constraints when the user states a year or range.

PICO extraction is intentionally conservative and rule-based. Missing fields remain absent. The original user question is never replaced by an expanded query.

### 2.2 Controlled query expansion

The planner currently includes a small, explicit synonym map for high-confidence variants, including myocardial infarction/heart attack, hypertension/high blood pressure, type 2 diabetes terminology, COPD terminology and randomized/randomised spelling.

PubMed and Europe PMC receive the original query and, when applicable, one expanded variant. Trusted guidance receives the original wording. Each source therefore has a bounded query workload rather than an unrestricted expansion fan-out.

### 2.3 Source-specific query execution

Added `retrieveEvidenceFromPlan` to `src/lib/evidence/adapters.server.ts`.

- Executes up to two planned query variants per adapter.
- Retains the existing bounded one-retry behavior per query.
- Isolates a failed query variant from successful variants and other adapters.
- Deduplicates merged results through the Phase 1 canonical deduplicator.
- Preserves source-level status and latency diagnostics.

### 2.4 Hybrid ranking

Added `src/lib/evidence/ranking.ts` and integrated it into `src/lib/assistant-core.server.ts`.

- Computes a BM25-style lexical score from title and abstract text.
- Uses the best semantic RAG similarity associated with a canonical source URL, when available.
- Adds question-type metadata fit for literature, systematic reviews, guidelines and patient guidance.
- Applies only explicit user-specified year bounds; it does not silently assume a recency window.
- Stores lexical, semantic, metadata and combined scores in internal evidence ranking signals.
- Ranks literature and guidance separately and applies the existing route-specific result budgets.

If RAG is unconfigured or unavailable, lexical and metadata scores are renormalized and retrieval continues. No new embedding model or reranker dependency is introduced.

### 2.5 Ranking evaluation helpers

Added `src/lib/evidence/evaluation.ts`.

The helper computes Precision@k, Recall@k and graded nDCG@k from caller-supplied relevance judgments. It returns `null` when labels are absent or no judged result is relevant. It does not create benchmark labels or claim that the current ranking has measured clinical accuracy.

### 2.6 Compatibility and safety

- No public `AssistantAnswer` schema changes.
- No frontend or source-card contract changes.
- No database migration or new environment variable.
- No cross-encoder or external ranking service.
- Existing urgent-safety and medication routes remain in place.
- Existing offline fallback remains available.
- Retrieved evidence remains untrusted data, not instructions.

---

## 3. Files added or updated

### Added

- `src/lib/evidence/query-planner.ts`
- `src/lib/evidence/ranking.ts`
- `src/lib/evidence/evaluation.ts`
- `src/lib/evidence/query-planner.test.ts`
- `src/lib/evidence/ranking.test.ts`
- `src/lib/evidence/evaluation.test.ts`

### Updated

- `src/lib/evidence/adapters.server.ts` — source-specific planned query execution.
- `src/lib/assistant-core.server.ts` — query planning, RAG semantic signal fusion and ranked evidence selection.
- `src/lib/assistant-core.server.test.ts` — isolated Europe PMC mock for deterministic integration tests.
- `src/lib/evidence/adapters.server.test.ts` — planned-query success and partial-failure coverage.
- `src/lib/evidence/query-planner.test.ts` — PICO outcome extraction assertion.

---

## 4. Tests and verification

Deterministic tests cover:

- question-type classification;
- original-query preservation and synonym expansion;
- source-specific query routing;
- conservative PICO extraction and explicit year constraints;
- lexical relevance ordering;
- semantic score contribution;
- question-type metadata fit;
- explicit date filtering;
- metric calculations and no-label behavior;
- adapter partial failure isolation;
- existing assistant source grounding and safety integration.

**CI status:** PASS — [GitHub Actions run 52337699220](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52337699220), commit `83d5c2a3bd287230788c1f97fd2ae423d72a35d4`. ESLint passed with zero errors (eight existing warnings); Vitest passed (31 files / 129 tests); production build and TypeScript check passed. Vitest printed a non-fatal shutdown diagnostic about two Vite servers after all tests passed, and the build printed a non-fatal `use client` bundling warning. The workflow completed successfully.

---

## 5. Known limitations and deferred work

1. The query planner is deterministic and intentionally small; it is not a full biomedical entity linker or clinical ontology parser.
2. PICO extraction is pattern-based and should not be treated as a validated clinical NLP model.
3. The synonym map is curated, not comprehensive. Query expansion should be expanded only with evaluation evidence and regression tests.
4. Semantic scores are available only for records whose canonical URLs match indexed RAG sources. New live records without RAG matches use lexical plus metadata scoring.
5. The current benchmark has no human relevance labels. Retrieval metrics cannot yet be reported honestly.
6. No cross-encoder was added. Phase 2 establishes a measurable baseline first; a reranker should be considered only after labelled evaluation demonstrates a worthwhile improvement.
7. Metadata fit is a retrieval heuristic, not a study quality or certainty rating.

---

## 6. Phase 2 exit assessment

| Exit criterion | Status |
|---|---|
| Original query preserved | PASS |
| Question-type-aware query planning | PASS |
| Conservative synonym expansion | PASS |
| PICO extracted only where explicit | PASS |
| Source-specific variants executed with isolation | PASS |
| BM25-style lexical ranking | PASS |
| Semantic RAG similarity included when available | PASS |
| Metadata fit included in hybrid score | PASS |
| Explicit date constraints respected | PASS |
| Literature and guidance budgets preserved | PASS |
| Precision/Recall/nDCG evaluation helper | PASS; human labels still required for actual metrics |
| CI and build exit gate | PASS — run 52337699220 |

**Next phase:** Phase 3 — structured evidence extraction, study characteristics, outcomes, limitations and passage provenance. Phase 3 should consume the ranked records and existing evidence passage contracts from this phase.

---

## 7. Change log

- 2026-12-28: Phase 2 query planner, source-specific query execution, hybrid ranking, evaluation helper, tests and assistant integration added.
- 2026-12-28: GitHub Actions run 52337699220 passed on commit `83d5c2a3bd287230788c1f97fd2ae423d72a35d4` (31 test files / 129 tests, lint, production build and TypeScript check).

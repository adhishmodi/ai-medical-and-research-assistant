# Evidence Intelligence — Phase 1: Source Adapters and Source Diversity

**Status:** Implemented and CI-verified  
**Roadmap:** Phase 1 (P0) in [Evidence Intelligence Architecture](./EVIDENCE_INTELLIGENCE_ARCHITECTURE.md#12-implementation-roadmap)  
**Scope:** Server-side source integration only. Existing public answer schema and frontend presentation remain unchanged.

---

## 1. Phase 1 plan

### Objectives

1. Establish a provider-neutral adapter contract for all live evidence sources.
2. Preserve PubMed, WHO and MedlinePlus while routing them through the common adapter layer.
3. Add Europe PMC as a complementary biomedical literature source.
4. Add official PMC Open Access (OA) service lookup and conservative article-level license checks.
5. Run sources independently with bounded retries, request timeouts, request pacing and failure isolation.
6. Normalize source metadata and deduplicate overlapping records.
7. Preserve per-source status, record count and latency diagnostics.
8. Keep the existing UI response contract, RAG schema and deployment configuration backward-compatible.

### Implementation sequence

| Step | Work | Acceptance condition |
|---|---|---|
| 1 | Define the adapter boundary and reuse existing normalized evidence contracts | Adapters return the common evidence record shape |
| 2 | Wrap PubMed and WHO/MedlinePlus | Existing sources remain available through the common registry |
| 3 | Implement Europe PMC search and record mapping | Results include stable identifiers, canonical URLs, abstract and publication metadata |
| 4 | Implement PMC OA access lookup | Full-text link is exposed only after an allowed license is confirmed |
| 5 | Add bounded parallel execution, retry, timeout and request pacing | One source failure does not discard successful results |
| 6 | Add cross-source deduplication | PMID, PMCID, DOI, canonical URL and title/year duplicates collapse |
| 7 | Integrate into the assistant pipeline | Existing answer and source UI contract remains unchanged |
| 8 | Add deterministic tests and document the handoff | Adapter, deduplication and license checks have test coverage |

---

## 2. Implementation delivered

### 2.1 Shared source adapter layer

Added:

- `src/lib/evidence/adapters.server.ts`
- `src/lib/evidence/dedupe.ts`
- `src/lib/evidence/rate-limit.server.ts`

The adapter registry now includes:

- **PubMed** — existing NCBI E-utilities implementation, wrapped into the normalized evidence model.
- **Europe PMC** — new biomedical literature adapter.
- **Trusted guidance** — existing WHO and MedlinePlus retrieval wrapped into the normalized model.

The adapter coordinator runs source adapters independently and returns a result per source with status, retrieval timestamp, latency, records and a safe error code. It retries a failed adapter once. A failure is isolated to that adapter; other successful adapters remain usable.

### 2.2 Europe PMC adapter

Added `src/lib/evidence/europe-pmc.server.ts`.

The adapter calls the official Europe PMC REST search endpoint and maps results to the shared evidence record contract. It retains:

- PMID, PMCID and DOI where provided;
- source record identifier;
- title, author string, abstract, journal and publication date;
- publication type and normalized source category;
- canonical article URL;
- retrieval query and timestamp;
- full-text access and license metadata when the PMC lookup confirms it.

The request result count is bounded (maximum 10). PMC license lookups are concurrency-limited and paced separately.

### 2.3 PMC full-text access and licensing

Added `src/lib/evidence/pmc-access.server.ts`.

The helper uses the official NCBI PMC OA service to check an article's OA record and license. It applies a conservative allow-list of recognized Creative Commons reuse licenses. A PMCID by itself is not treated as permission to reuse an article.

- `open`: a recognized reusable license and OA package link are present; an official Europe PMC full-text XML URL is recorded.
- `restricted`: no OA record or no recognized reusable license is found.
- `unavailable`: the lookup cannot be completed or the identifier is invalid.

**Important boundary:** Phase 1 performs access/license lookup and records the eligible full-text URL. It does not download, persist or redistribute article full-text content. Full-text acquisition and passage extraction belong to later roadmap work and must continue to honor article-level terms.

### 2.4 Normalization and deduplication

The coordinator deduplicates records in this order:

1. PMID;
2. PMCID;
3. DOI;
4. canonical URL;
5. normalized title plus publication year as a fallback.

When an overlapping record is found, the canonical record is retained while missing identifiers, abstract and permitted PMC access/license metadata are merged. Distinct clinical-trial registry entries are not merged by this literature deduplicator.

### 2.5 Assistant integration

Updated `src/lib/assistant-core.server.ts` to use the adapter coordinator. PubMed and Europe PMC records are mapped into the existing research-source representation; WHO and MedlinePlus remain guidance sources.

The assistant metadata now carries optional per-source diagnostics:

- source identifier;
- status (`ok`, `empty`, `unavailable` or `error`);
- record count;
- latency in milliseconds.

The existing response schema, source rendering contract, safety routing, AI provider chain and offline fallback are preserved. Europe PMC results are also eligible for the existing RAG indexing path; the RAG storage schema has not been changed.

---

## 3. Files added or updated

### Added

- `src/lib/evidence/adapters.server.ts`
- `src/lib/evidence/dedupe.ts`
- `src/lib/evidence/europe-pmc.server.ts`
- `src/lib/evidence/pmc-access.server.ts`
- `src/lib/evidence/rate-limit.server.ts`
- `src/lib/evidence/adapters.server.test.ts`
- `src/lib/evidence/dedupe.test.ts`
- `src/lib/evidence/pmc-access.server.test.ts`

### Updated

- `src/lib/assistant-core.server.ts` — integrated adapter retrieval and source diagnostics.
- `src/lib/pubmed.server.ts` — optional source label on the existing article type.
- `src/lib/rag/index.server.ts` — preserve the literature source organization when indexing.
- `src/lib/evidence/types.ts` — formatting correction from the Phase 0 CI failure.
- `src/lib/evidence/benchmark.ts` — formatting correction from the Phase 0 CI failure.
- `README.md` — Phase 1 implementation report link.
- `testing/README.md` — updated test inventory and Phase 1 coverage.

No database migration or new environment variable was required.

---

## 4. Tests and verification

Added deterministic tests for:

- adapter success, empty result and isolated source failure;
- bounded retry behavior;
- deduplication by stable identifiers and preservation of PMC metadata;
- distinct records remaining separate;
- invalid PMCID handling;
- eligible license recognition;
- restrictive/unknown license behavior and suppression of the full-text URL.

The existing 50-question benchmark remains a query fixture set, not a gold-standard relevance dataset. Human relevance labels are still required before calculating precision, recall or nDCG.

**CI status:** PASS — [GitHub Actions run 52335367369](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52335367369), commit `801eb5e51ee54fe5d9c47fc07f97d886ef641239`. ESLint passed; Vitest passed (28 files / 115 tests); production build and TypeScript check passed. Vitest printed a non-fatal shutdown diagnostic about two Vite servers after reporting all tests passed; the job and workflow completed successfully.

---

## 5. Safety, licensing and compatibility review

- No full-text content is fetched or stored by this phase.
- No paywall or publisher restriction is bypassed.
- Full-text URL exposure requires the PMC OA service to confirm a recognized reusable license.
- Source failures are isolated and reported through diagnostics.
- Retrieved records remain evidence data, not prompt instructions.
- Existing urgent-safety and medication guardrails are unchanged.
- Existing public answer and frontend source contracts are unchanged.
- Existing RAG schema and server-side credential model are unchanged.

---

## 6. Phase 1 exit assessment

| Exit criterion | Status |
|---|---|
| Each adapter is independently testable | PASS — CI |
| Existing PubMed and guidance sources use the common adapter boundary | Implemented |
| Europe PMC search and normalization are integrated | Implemented |
| Overlapping literature records are deduplicated | PASS — CI |
| A source failure does not fail other sources | PASS — CI |
| PMC full-text lookup is license-aware | PASS — CI |
| Restricted full text is not fetched or stored | Satisfied by implementation boundary |
| Source-level retrieval diagnostics are retained | Implemented |
| Existing response compatibility is preserved | PASS — CI |

Phase 1 implementation and CI exit gate are complete. Phase 2 can begin when requested.

## 7. Phase 2 handoff

Phase 2 is **Query Expansion and Hybrid Retrieval**. It should build on the normalized records and source diagnostics delivered here:

1. question-type-aware query planning;
2. PICO extraction where applicable;
3. controlled synonym and source-specific query variants;
4. lexical/BM25 ranking combined with existing vector similarity;
5. metadata and source-type filters;
6. ranking diagnostics and benchmark evaluation;
7. optional bounded reranker experiment only if measured gains justify the cost.

Do not add a cross-encoder or change ranking weights without benchmark evidence. Keep source provenance and deduplication in the retrieval path.

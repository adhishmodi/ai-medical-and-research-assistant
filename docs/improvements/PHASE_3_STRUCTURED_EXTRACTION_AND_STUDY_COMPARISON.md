# Evidence Intelligence — Phase 3: Structured Extraction and Study Comparison

**Status:** Implemented and CI-verified  
**Roadmap:** Phase 3 (P1) in [Evidence Intelligence Architecture](./EVIDENCE_INTELLIGENCE_ARCHITECTURE.md#12-implementation-roadmap)  
**Scope:** Structured extraction from retrieved source text, provenance-preserving passages, null-safe study comparison, conservative disagreement flags and an evidence table in the Research Evidence Explorer.

---

## 1. Detailed implementation plan

### 1.1 Objectives

1. Convert selected retrieved abstracts and guidance descriptions into a normalized study-evidence structure.
2. Preserve the exact source passage for every extracted outcome and provide stable passage identifiers.
3. Record SHA-256 hashes and character offsets for provenance checks.
4. Extract only fields supported by the retrieved text: study design, population, sample size, intervention, comparator, outcomes, follow-up and limitations.
5. Keep unknown fields absent in the extraction model and display them as not reported in the UI.
6. Distinguish abstract, registry and guideline extraction bases. Do not label an abstract summary as full-text extraction.
7. Provide a side-by-side study comparison structure without ranking studies or assigning clinical certainty.
8. Surface possible outcome-direction disagreements only when matching extracted outcome labels contain explicit opposing direction terms.
9. Add a structured evidence table and expandable supporting passages to the Research Evidence Explorer.
10. Preserve the existing source list, search filters, response contract fields and safety behavior.

### 1.2 Planned implementation sequence

| Step | Planned work | Acceptance condition |
|---|---|---|
| 1 | Inspect existing evidence contracts, PubMed/guidance search and evidence explorer | Reuse the Phase 0 contracts and existing search route |
| 2 | Add bounded, deterministic passage segmentation | Each passage has an evidence ID, stable passage ID, source offsets and SHA-256 hash |
| 3 | Add conservative study extraction | Only explicitly reported fields are populated; absent values remain unknown |
| 4 | Record extraction basis | Abstract, registry and guideline basis are distinguishable |
| 5 | Add comparison data structures | Study rows preserve null values and source-level outcomes |
| 6 | Add cautious disagreement detection | Opposing explicit direction terms are flagged for review, not labelled as a proven contradiction |
| 7 | Integrate extraction with evidence search API | Existing source results and status fields remain present |
| 8 | Add evidence table UI | Study details and expandable exact passages are visible |
| 9 | Add deterministic tests | Passage integrity, field extraction, missing data and disagreement behavior are covered |
| 10 | Document and verify | Lint, tests, production build and TypeScript check pass in GitHub Actions |

### 1.3 Extraction policy

- The first implementation is deterministic and rule-based; it does not ask an LLM to invent missing study characteristics.
- Study design is copied from retrieved metadata when available.
- Sample size is extracted only from explicit sample-size or enrolment expressions.
- Population, intervention, comparator, follow-up and limitations are retained as source sentences rather than rewritten as unsupported summaries.
- Outcome findings retain the source sentence and a passage ID.
- A direction label is a lexical description of reported wording, not an effect-size estimate, clinical interpretation or quality assessment.
- The extraction service is bounded to 60,000 source characters and 80 passages per record.
- Abstract-derived content is marked as abstract-based. The current retrieval pipeline does not fetch arbitrary full text; full-text extraction is not claimed.

### 1.4 Comparison and disagreement policy

The comparison layer creates one row per extracted record. Missing values are represented as `null` in the comparison structure and displayed as “Not reported in retrieved text”.

A potential directional disagreement is emitted only when:
- two or more records have the same normalized extracted outcome label; and
- the source wording explicitly contains both an increase and a decrease direction across those records.

This is a review signal, not a conclusion that studies are clinically contradictory. Differences in population, intervention, comparator, measurement method, follow-up and study design still require interpretation. No pooling, meta-analysis, causal inference or evidence-certainty grading is performed.

---

## 2. Implementation delivered

### 2.1 Provenance-preserving passage extraction

Added `src/lib/evidence/extraction.ts`.

- Splits source text into bounded sentence-level passages.
- Retains the source record ID and character offsets.
- Creates a deterministic passage ID from the evidence ID and passage hash.
- Computes a SHA-256 content hash over the normalized passage text.
- Limits extraction to 60,000 characters and 80 passages per record.

### 2.2 Structured study extraction

The extraction service populates the existing `ExtractedStudyEvidence` contract with:
- extraction basis;
- study design from source metadata;
- population;
- explicitly reported sample size;
- intervention and comparator wording;
- reported outcomes and result sentences;
- follow-up wording;
- limitations;
- exact supporting passage objects; and
- complete, partial or insufficient extraction status.

Added an optional `effectDirection` field to `ExtractedOutcome`. The field records only explicit increase/decrease/no-change wording and is not a numeric effect estimate.

### 2.3 Study comparison and disagreement data

Added `src/lib/evidence/comparison.ts`.

- Produces null-preserving comparison rows.
- Keeps the source extraction basis and extraction status visible.
- Groups outcomes by normalized extracted label.
- Emits a `directional_disagreement` review flag only for explicit opposing increase/decrease wording.
- Does not infer contradiction from missing or unclear directions.

### 2.4 Evidence search integration

Updated `src/routes/api/evidence/search.ts`.

The existing API response fields remain available. The response now additionally contains:
- `studies` — extracted study evidence from directly retrieved PubMed and guidance records;
- `studyTitles` — a mapping from evidence IDs to display titles; and
- `directionalDisagreements` — conservative review flags from the comparison module.

RAG-only chunks are not relabelled as complete study abstracts. The structured study extraction uses direct source records returned by PubMed and the trusted-guidance adapters.

### 2.5 Evidence table UI

Added `src/components/EvidenceStudyTable.tsx` and integrated it into `src/routes/evidence.tsx`.

The Research Evidence Explorer now displays:
- study design;
- population;
- sample size;
- intervention;
- comparator;
- extracted outcomes and reported findings;
- limitations and follow-up;
- extraction basis and status; and
- expandable supporting passages with passage identifiers and abbreviated SHA-256 hashes.

Potential directional disagreements are displayed separately with an explicit warning that they are not proof of clinical contradiction.

### 2.6 Tests

Added:
- `src/lib/evidence/extraction.test.ts`
- `src/lib/evidence/comparison.test.ts`

Extended:
- `src/routes/api/evidence/-search.test.ts`

Test coverage includes explicit sample-size extraction, outcome-to-passage links, deterministic hashes and offsets, missing-field handling, empty abstracts, registry basis, null-preserving comparison and conservative disagreement detection.

---

## 3. Files added or updated

### Added
- `src/lib/evidence/extraction.ts`
- `src/lib/evidence/extraction.test.ts`
- `src/lib/evidence/comparison.ts`
- `src/lib/evidence/comparison.test.ts`
- `src/components/EvidenceStudyTable.tsx`
- `docs/improvements/PHASE_3_STRUCTURED_EXTRACTION_AND_STUDY_COMPARISON.md`

### Updated
- `src/lib/evidence/types.ts` — optional outcome direction metadata.
- `src/routes/api/evidence/search.ts` — extraction and comparison response fields.
- `src/routes/api/evidence/-search.test.ts` — API extraction contract assertions.
- `src/routes/evidence.tsx` — structured evidence table and disagreement notices.
- `README.md` — Phase 3 documentation link.
- `testing/README.md` — updated test-file inventory.

---

## 4. Compatibility, persistence and safety

- Existing evidence-search fields and source-card behavior are retained.
- No new environment variables or external extraction provider are required.
- No database migration was added. Passage objects and extracted study records are currently returned with the evidence-search response and held in the page's response state; they are not yet durably persisted in Supabase.
- Durable evidence/passage storage is intentionally deferred until the project defines retention, source-versioning and re-extraction behavior. Phase 4 can consume the passage IDs and hashes without requiring a public answer-schema break.
- The feature is educational research support, not a clinical appraisal or decision-support system.
- Retrieved source text remains untrusted evidence content, not instructions.

---

## 5. Tests and verification

**CI status:** PASS — [GitHub Actions run 52339524103](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52339524103), final Phase 3 code commit `ffec6ef848dabeca6a27a36df3ed1ad0a8d33211`. ESLint passed with zero errors (eight existing warnings); Vitest passed (33 files / 136 tests); production build and TypeScript check passed. Vitest emitted a non-fatal shutdown diagnostic about two Vite servers after tests passed. The build emitted the existing non-fatal module-level `use client` bundling warning. The workflow completed successfully.

---

## 6. Known limitations and deferred work

1. The extraction rules are conservative heuristics, not a validated biomedical information-extraction model.
2. Complex abstracts, tables, multi-arm trials, non-English sources and unusual reporting formats may not be parsed completely.
3. Extracted text is not independently checked by a human reviewer.
4. Outcome-direction flags do not normalize outcome scales or assess statistical significance, clinical importance or subgroup effects.
5. Full-text retrieval is not introduced in this phase. The UI must not imply full-text review when only an abstract was available.
6. Durable database persistence and source-version lifecycle are deferred; the current passage model is request-scoped.
7. Formal risk-of-bias appraisal, GRADE certainty assessment, meta-analysis and causal interpretation are out of scope.
8. Trial registry and publication linking remains limited to the existing contracts; no ClinicalTrials.gov adapter is added in this phase.

---

## 7. Phase 3 exit assessment

| Exit criterion | Status |
|---|---|
| Extracted fields trace to exact source passages | Implemented with passage IDs, offsets and SHA-256 hashes |
| Missing study data remains unknown | Implemented; comparison rows use null and UI displays not reported |
| Abstract-only extraction is visibly distinguished | Implemented |
| Study comparison data structure | Implemented |
| Potential outcome-direction disagreements surfaced cautiously | Implemented |
| Evidence table UI | Implemented |
| Durable database persistence | Deferred; no migration or retention policy added |
| CI and production build | PASS — [GitHub Actions run 52339524103](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52339524103) |

**Next phase:** Phase 4 — evidence-first generation and claim citations. Phase 4 should consume the extracted study records and passage identifiers, build a compact evidence packet, and verify claim-to-passage relationships without changing urgent-care or medication safety behavior.

---

## 8. Change log

- 2026-12-28: Phase 3 extraction, passage provenance, study comparison, disagreement review flags, evidence table UI and regression tests implemented.
- 2026-12-28: GitHub Actions run 52339524103 passed on commit `ffec6ef848dabeca6a27a36df3ed1ad0a8d33211` (33 test files / 136 tests, lint, production build and TypeScript check).

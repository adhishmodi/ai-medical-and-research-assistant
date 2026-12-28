# Evidence Intelligence — Phase 5: Evaluation and Quality Measurement

**Status:** Implemented and CI-verified.  
**Phase:** 5 of the Evidence Intelligence roadmap  
**Date:** 2026-12-29  
**Repository:** [AI Medical & Research Assistant](https://github.com/adhishmodi/ai-medical-and-research-assistant)

---

## 1. Purpose

Phase 5 establishes reproducible, human-judgment-based evaluation for the retrieval, structured evidence and claim-traceability capabilities delivered in Phases 0–4. It adds metric helpers and annotation contracts, but it must not manufacture ground truth or present synthetic fixtures as clinical validation.

The existing 50-question benchmark is a fixed synthetic query set. It has expected source-type hints and evaluator notes, but no gold article IDs, graded relevance labels or claim-level human judgments. Phase 5 preserves that distinction.

## 2. Pre-implementation workflow and repository review

Before implementation, the default-branch Actions history was inspected.

- Latest run at review time: [CI run #434](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52342163240).
- Commit: `edbdd304e6ad6f2ce1f6651e691834c8cbdea864`.
- Conclusion: **success**.
- The run validates the Phase 4 documentation commit. The preceding implementation commit was also green in [run #432](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52341707287).
- CI workflow: `.github/workflows/ci.yml`; frozen Bun install, ESLint, Vitest, production build and TypeScript check.
- Repository test baseline recorded by Phase 4: 34 Vitest files / 140 tests.

Reviewed the Phase 0–4 architecture and implementation documents, current benchmark, ranking evaluator, claim-audit implementation, shared evidence contracts, test inventory and CI workflow.

## 3. Scope and non-goals

### In scope

1. Make retrieval metric calculation safe for short result lists, duplicate IDs, invalid relevance grades and absent human judgments.
2. Add claim-support and citation traceability evaluation against explicit reviewer judgments.
3. Define machine-readable annotation formats for retrieval relevance and claim/citation support.
4. Define a reviewer rubric, adjudication guidance and dataset-completeness rules.
5. Add deterministic unit tests using synthetic fixtures only.
6. Document reproducible evaluation commands, reporting requirements, limitations and phase exit criteria.
7. Preserve existing runtime retrieval, answer generation, UI, public response contracts and safety behavior.

### Out of scope

- Generating gold relevance labels automatically or treating expected source types as gold labels.
- Calling live biomedical APIs as part of unit tests.
- Claiming medical, clinical or scientific validation.
- An LLM-as-judge as ground truth.
- Changing ranking weights, retrieval behavior, generation prompts or claim-audit thresholds.
- Persistent evaluation database, new secrets, environment variables or migrations.
- Reporting performance scores until a reviewer-labelled dataset has actually been completed and evaluated.

## 4. Detailed implementation plan

| Step | Planned work | Deliverable | Acceptance criteria |
|---|---|---|---|
| 5.1 | Inspect current `evaluateRanking`, benchmark fixtures and claim audit | Compatibility review | Existing Phase 0–4 contracts and runtime behavior are preserved |
| 5.2 | Harden ranking metrics | `src/lib/evidence/evaluation.ts` | Correct denominator for short lists; duplicate retrieval IDs do not inflate counts; invalid inputs are safely rejected or ignored; no judgments returns null |
| 5.3 | Add claim/citation evaluation | Same evaluation module | Reviewer-labelled claim support and passage IDs produce support precision/recall/F1 and citation precision/recall; no labels returns null |
| 5.4 | Add retrieval annotation template | `testing/evidence-evaluation/retrieval-judgments.template.jsonl` | One query record can store reviewed evidence IDs and graded relevance 0–3 with reviewer/provenance metadata |
| 5.5 | Add claim annotation template | `testing/evidence-evaluation/claim-judgments.template.jsonl` | Claim IDs can be labelled supported/unsupported and linked to exact relevant passage IDs |
| 5.6 | Write annotation and review protocol | `testing/evidence-evaluation/README.md` | Rubric distinguishes relevance, support, citation correctness and completeness; ambiguous labels require adjudication |
| 5.7 | Add tests | `src/lib/evidence/evaluation.test.ts` | Short list, duplicate IDs, missing labels, graded ranking, unsupported claims, citation matching and partial coverage are tested |
| 5.8 | Update repository documentation | README, testing README and execution log | Phase 5 is linked; the synthetic-vs-human label distinction is explicit |
| 5.9 | Run and inspect CI | GitHub Actions | Frozen install, lint, all tests, build and TypeScript check pass on the final commit |

## 5. Evaluation definitions

### 5.1 Retrieval relevance

Reviewers assign a graded relevance value to each retrieved record for a benchmark question:

- **0 — Not relevant:** Does not answer or materially inform the question.
- **1 — Marginal:** Related topic, but weak match to population, intervention/exposure, comparator, outcome, setting or question intent.
- **2 — Relevant:** Directly informs an important part of the question, with some limitations or incomplete coverage.
- **3 — Highly relevant:** Directly addresses the question and its key concepts/population/outcomes.

Report Precision@k, Recall@k and nDCG@k only when judgments are available. Recall is meaningful only relative to the set of relevant records identified and judged for that query. Record the judged pool and its completeness; unjudged records must not silently be treated as irrelevant.

### 5.2 Claim support

For each generated claim, a reviewer labels whether the retrieved cited passages support the claim's meaning:

- **Supported:** The cited passage(s) substantiate the claim without a material contradiction or unsupported strengthening.
- **Unsupported:** The cited passage(s) do not substantiate the claim, materially misstate it, or no valid support exists.
- **Needs adjudication:** Meaning or evidence relationship is ambiguous; exclude from primary metrics until resolved.

Report claim-support precision, recall and F1 against reviewer labels. Report the system's unsupported-claim rate separately as a descriptive rate; it is not a substitute for reviewer-labelled support accuracy.

### 5.3 Citation quality

A citation is correct when the cited source and exact passage genuinely support the attached claim. A citation is complete when all material evidence references identified by reviewers are represented in the answer's citation set. Evaluate passage IDs, not just source titles or URLs.

- Citation precision = reviewer-confirmed correct cited passages / all cited passages.
- Citation recall/completeness = reviewer-confirmed relevant cited passages / all reviewer-identified relevant passages.

Do not equate lexical overlap from Phase 4 with semantic support. The deterministic claim audit is the system output being evaluated, not the gold reviewer label.

## 6. Annotation governance and reporting rules

- Use synthetic benchmark questions and public biomedical records only; never use patient records or personal health information.
- Record query ID, exact retrieved result pool, source identifier, canonical URL, retrieval timestamp, system commit and reviewer ID.
- Two reviewers should independently label a meaningful evaluation subset where feasible. Resolve disagreements by documented adjudication; do not average incompatible labels.
- Keep an explicit `unjudged` state. Do not infer relevance from source type, rank, lexical score or the model's claim-audit status.
- Report dataset size, number of judged queries/records/claims, reviewer agreement or disagreement, exclusions and missing judgments beside every metric.
- Separate development/tuning questions from a held-out evaluation subset to reduce benchmark overfitting.
- Report per-category results as well as aggregate results when sample size permits.
- A metric run with no human labels must return `null`/not evaluated, not zero.
- Automated unit tests validate metric arithmetic and data handling only. They do not validate medical accuracy.

## 7. Expected files

### Added
- `src/lib/evidence/evaluation.test.ts` (extended)
- `testing/evidence-evaluation/README.md`
- `testing/evidence-evaluation/retrieval-judgments.template.jsonl`
- `testing/evidence-evaluation/claim-judgments.template.jsonl`
- This Phase 5 implementation report.

### Updated
- `src/lib/evidence/evaluation.ts`
- `README.md`
- `testing/README.md`
- `testing/TEST_EXECUTION_LOG.md`

No database migration, environment variable, external service or public answer schema change is planned.

## 8. Exit criteria

- [x] Metric helpers handle missing/partial judgments safely.
- [x] Retrieval metrics are covered by deterministic tests.
- [x] Claim-support and citation metrics are covered by deterministic tests.
- [x] Annotation templates and reviewer rubric are documented.
- [x] README and testing workspace link Phase 5 materials.
- [x] Final GitHub Actions run passes install, lint, tests, build and type-check.
- [x] No benchmark performance score is claimed without completed human annotation.

## 9. Implementation results

### 9.1 Delivered implementation

**Retrieval metric hardening** in `src/lib/evidence/evaluation.ts`: 
- Precision@k now divides by the number of unique results actually returned when fewer than k are available.
- Duplicate result IDs are deduplicated before metric calculation.
- Invalid/negative relevance grades are excluded.
- If any item in the evaluated top-k result set lacks a human judgment, the helper returns `null` rather than silently treating that item as irrelevant.
- No usable judgments or no judged-relevant records returns `null`.
- nDCG uses graded relevance values and standard exponential gain.

**Claim and citation evaluation** in the same module:
- `evaluateClaimAudit` compares Phase 4 audit output with reviewer-labelled supported/unsupported claims.
- Reports claim-support precision, recall and F1.
- Compares exact passage IDs to report citation precision and citation recall/completeness.
- Reports the descriptive unsupported-claim rate separately.
- Ignores duplicate claim judgments and deduplicates passage IDs.
- Returns `null` when no reviewer judgment matches an audited claim.

**Reviewer workflow:**
- Added retrieval and claim annotation JSONL templates.
- Added a rubric and process guide covering graded relevance, claim support, passage-level citation correctness/completeness, independent review, adjudication, held-out evaluation, pool completeness and reporting requirements.
- Updated README and testing workspace documentation.
- No retrieval ranking weights, generation behavior, UI, public response schema, migrations or environment variables changed.

### 9.2 Files changed

- Updated `src/lib/evidence/evaluation.ts`.
- Extended `src/lib/evidence/evaluation.test.ts`.
- Added `testing/evidence-evaluation/README.md`.
- Added `testing/evidence-evaluation/retrieval-judgments.template.jsonl`.
- Added `testing/evidence-evaluation/claim-judgments.template.jsonl`.
- Updated `README.md`, `testing/README.md` and `testing/TEST_EXECUTION_LOG.md`.

### 9.3 CI verification

**Final result: PASS** — [GitHub Actions run #445](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52412202052), final commit `df8430cdae30ae21c4b117c5a7df1dcc97390f7f`.

- Frozen Bun lockfile installation: PASS.
- ESLint: PASS, 0 errors and 8 existing warnings.
- Vitest: PASS, **34 test files / 146 tests**.
- Production build: PASS.
- TypeScript `tsc --noEmit`: PASS.

An earlier attempt, run [#444](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52412111911), failed only because Prettier required a line wrap in the new evaluator. The formatting was corrected and final run #445 passed every quality gate.

The test output retains the repository's previously observed non-fatal Vitest shutdown diagnostic about two Vite servers. The build also retains non-fatal dependency `use client` bundling warnings. Neither caused the successful workflow to fail.

### 9.4 Evaluation status and limitations

The metric code and annotation process are implemented, but **the 50 benchmark questions have not yet been human-labelled**. No Precision@10, Recall@10, nDCG@10, claim-support or citation-quality performance score is claimed. The templates are ready for reviewers; actual annotation, adjudication and held-out evaluation remain future work.

CI verifies metric arithmetic and software behavior only. It does not establish medical accuracy, semantic entailment, clinical safety, evidence quality or clinical utility.

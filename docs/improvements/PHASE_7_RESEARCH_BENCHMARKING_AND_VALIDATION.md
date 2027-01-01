# Evidence Intelligence — Phase 7: Research Benchmarking and Validation

**Status:** In progress — repository audit and evaluation protocol  
**Phase:** 7  
**Date:** 2026-12-31  
**Repository:** [AI Medical & Research Assistant](https://github.com/adhishmodi/ai-medical-and-research-assistant)  
**Branch:** `improvement/phase-7-research-benchmarking`

---

## 1. Purpose

Phase 7 establishes a trustworthy, reproducible baseline for the research capabilities implemented in Phases 0–6. It answers a basic question before further feature development:

**How well does the current system retrieve relevant biomedical evidence and produce claims and citations that human reviewers consider supported?**

This phase is measurement-first. Do not change retrieval weights, prompts, source coverage or claim verification thresholds before the baseline capture is frozen, except for fixes required to make evaluation safe and reproducible. Record any unavoidable change and its reason.

The phase is not intended to prove clinical safety, medical truth, regulatory readiness or superiority over Consensus.

## 2. Repository audit and existing assets

The following assets were inspected on the default branch at commit `910f2018f85f0615e2bdf4f23beaf51f10d6c645`:

| Asset | Current role | Phase 7 use |
|---|---|---|
| `src/lib/evidence/benchmark.ts` | 50 synthetic EIA query fixtures across research question categories | Freeze and execute the query set |
| `src/lib/evidence/evaluation.ts` | Precision@k, Recall@k, nDCG@k and claim/citation metric helpers | Reuse; do not duplicate |
| `src/lib/evidence/evaluation.test.ts` | Deterministic tests for metric arithmetic and edge cases | Extend only if a real gap is found |
| `testing/evidence-evaluation/README.md` | Human review rubric and adjudication protocol | Use as the annotation standard |
| `retrieval-judgments.template.jsonl` | Query-level graded evidence relevance template | Store reviewer judgments |
| `claim-judgments.template.jsonl` | Claim support and exact passage judgment template | Store claim/citation judgments |
| `docs/improvements/PHASE_5_EVALUATION_AND_QUALITY_MEASUREMENT.md` | Phase 5 implementation record | Preserve as the metric/tooling baseline |
| `docs/improvements/PHASE_6_SOURCE_RELIABILITY_AND_OPERATIONAL_RESILIENCE.md` | Source reliability implementation record | Include source availability in evaluation context |

### Findings confirmed by repository inspection

1. The benchmark contains 50 synthetic question fixtures (EIA-001–EIA-050), with category, expected source-type hints and reviewer notes.
2. The query fixtures do not contain gold article identifiers, graded relevance labels, gold answers or gold supporting passage IDs.
3. The metric helpers return no ranking result when labels are absent or when the evaluated top-k pool contains unjudged results. This is the correct conservative behavior.
4. Claim-audit evaluation compares Phase 4 audit output with human claim-support and passage labels; it does not itself establish semantic entailment.
5. Annotation templates and reviewer instructions already exist. Phase 7 should operationalize them rather than create a second incompatible format.
6. No measured research-quality baseline can be claimed from the current fixtures or metric unit tests alone.

## 3. Scope

### In scope

- Freeze the benchmark version and application commit used for baseline capture.
- Review the 50 questions for ambiguity, category coverage, outdated terminology and duplicate intent; preserve original IDs and document any exclusions.
- Capture exact ranked retrieval results, source metadata, stable IDs, timestamps and source availability for each query.
- Capture answer claims, citation references and exact passage IDs for claim review.
- Obtain independent human relevance and claim-support judgments.
- Adjudicate disagreements while preserving original reviewer labels.
- Calculate retrieval, claim-support and passage-citation metrics using existing helpers or a reviewed extension.
- Report per-category and aggregate results, coverage, missingness and limitations.
- Identify the highest-impact quality gaps and create a prioritized Phase 8–10 backlog.
- Keep development/tuning and held-out evaluation data separate.

### Out of scope

- Changing retrieval, ranking, query expansion, prompts or runtime behavior before baseline capture.
- Automatically generating gold labels with an LLM.
- Treating expected source types, source rank or lexical similarity as gold relevance.
- Claiming clinical accuracy, safety, regulatory readiness or superiority to another product.
- Calling live external providers in deterministic unit tests.
- Adding new sources, a new database, migrations or secrets solely for this phase.
- Publishing scores when reviewer labels, candidate pools or source captures are incomplete.

## 4. Evaluation design

### 4.1 Freeze the baseline

Record the following before running the benchmark:

- exact application commit SHA and branch;
- benchmark file version/hash and query IDs;
- source adapters enabled and source-specific settings;
- retrieval limits, ranking settings and date filters;
- model/provider and model identifier for answer generation (never record credentials);
- evaluation environment and URL;
- capture date/time in ISO 8601 with timezone;
- any unavailable source or runtime dependency.

Do not mix results from different application commits or materially different source settings in one baseline table.

### 4.2 Query coverage and split

Start with all 50 EIA questions. Review all questions for suitability before capture. If the team later needs development and held-out subsets, define a stratified split by benchmark category before inspecting comparative scores, record the exact IDs and keep the held-out subset untouched during tuning.

Do not assume that 50 synthetic questions represent the full range of real biomedical research questions. Report category counts and gaps.

### 4.3 Retrieval capture

For each query, preserve the full candidate pool available to the evaluation process, not only the top result. Each record should include:

- EIA query ID and exact question;
- rank and stable evidence ID;
- PMID, PMCID, DOI, NCT ID or other stable source identifier when available;
- source adapter/type and canonical URL;
- title, publication year/date and abstract/record metadata needed for review;
- retrieval timestamp and application commit;
- source status, including empty, unavailable, timeout or circuit-open state;
- duplicate/overlap information where available.

Keep the capture immutable after review begins. If a candidate pool is incomplete because a source failed or the runtime was unavailable, mark it incomplete and record why.

### 4.4 Retrieval relevance review

Use the existing 0–3 rubric in `testing/evidence-evaluation/README.md`:

- 0 — not relevant;
- 1 — marginal;
- 2 — relevant;
- 3 — highly relevant.

Reviewers should assess population, intervention/exposure, comparator, outcomes, setting, study type and question intent as applicable. Expected source-type hints are not gold labels. Where feasible, reviewers should inspect a broader candidate pool and identify relevant records missed by the system; otherwise recall must be described as relative to the judged pool, not total literature recall.

### 4.5 Claim and citation review

For each answer claim, reviewers inspect the actual cited passage and source record. Label:

- supported;
- unsupported;
- needs adjudication.

Record exact passage IDs independently judged to support the claim. Check whether numerical values, units, population, intervention, comparator, outcome, follow-up period and causal wording are represented accurately. A source URL resolving to the right paper is not sufficient evidence of claim support.

### 4.6 Reviewer process

- Use two independent reviewers for the core benchmark wherever feasible.
- Reviewers should label independently before seeing each other's decisions.
- Preserve both original labels, reviewer rationales and adjudicated label.
- Use a third reviewer/project guide to resolve disagreements.
- Record agreement and disagreement counts. If a formal agreement statistic is used, state the statistic, sample size and limitations.
- Do not silently discard difficult or ambiguous records. Mark them unjudged or needs-adjudication and explain exclusions.

### 4.7 Metrics

Use the existing helpers in `src/lib/evidence/evaluation.ts`:

| Area | Metric | Interpretation |
|---|---|---|
| Retrieval | Precision@5 and Precision@10 | Share of retrieved top-k records judged relevant |
| Retrieval | Recall@10 | Share of the judged relevant pool retrieved in top 10 |
| Retrieval | nDCG@10 | Ranking quality using graded relevance |
| Claims | Support precision, recall and F1 | Agreement of Phase 4 claim audit with reviewer support labels |
| Citations | Passage precision and recall | Correctness and completeness of cited passage IDs |
| Descriptive | Unsupported-claim rate | System audit's descriptive unsupported/conflicting claim share; not a substitute for reviewer accuracy |
| Coverage | Judged/available records and query completion | Completeness and representativeness of the evaluated pool |
| Reliability | Source success/empty/unavailable counts and latency | Context for interpreting retrieval quality |

Report metric denominators, query counts, record counts, claim counts, exclusions and unjudged counts. Do not average per-query values without specifying the aggregation method. Report per-category results where sample size permits. Do not report a metric as zero when it was not evaluated.

### 4.8 Comparative systems

If comparing with Consensus, MedWhy or another assistant, use the same question wording, equivalent date window and a prewritten prompt. Capture each system's response and citations at the same evaluation time. Apply the same reviewer rubric, blind system identity where feasible, and record product/version/access limitations.

Compare retrieval, claim support, citation quality, evidence coverage, synthesis quality, latency and usability separately. Do not make a superiority claim from anecdotal examples or a small convenience sample.

## 5. Work plan and deliverables

| Task | Work | Deliverable | Acceptance criteria |
|---|---|---|---|
| 7.1 | Freeze baseline and benchmark manifest | Baseline manifest | Commit, benchmark version/hash, settings and IDs recorded |
| 7.2 | Audit 50 query fixtures | Query coverage review | Ambiguities, category counts, exclusions and terminology notes documented |
| 7.3 | Define retrieval capture format and capture results | Immutable retrieval capture files | Stable IDs, ranks, provenance, timestamps and source failures recorded |
| 7.4 | Capture system answers and claim/passage references | Answer capture files | Exact answer, claims and citation/passage IDs preserved |
| 7.5 | Conduct independent review | Completed retrieval and claim JSONL judgments | Reviewer IDs, rationale, completeness and labels valid |
| 7.6 | Adjudicate reviewer disagreement | Adjudication records | Original labels preserved and final decisions explained |
| 7.7 | Calculate baseline metrics | Baseline report | Metrics computed only on eligible judged data with denominators |
| 7.8 | Analyze category and failure patterns | Gap analysis | Highest-impact retrieval, citation and synthesis weaknesses prioritized |
| 7.9 | Add deterministic validation/tests for evaluation artifacts if needed | Tests and CI evidence | Invalid/incomplete annotation records are rejected or clearly flagged |
| 7.10 | Update roadmap and testing records | Updated project docs | Phase status and all blocked/not-run work are transparent |

## 6. Required Phase 7 artifacts

- `testing/evidence-evaluation/phase-7-baseline-manifest.template.json`
- `testing/evidence-evaluation/PHASE_7_BASELINE_REPORT_TEMPLATE.md`
- `testing/evidence-evaluation/retrieval-captures/` (one versioned capture file per frozen run, when available)
- `testing/evidence-evaluation/answer-captures/` (answer/claim/passage records, when available)
- Completed reviewer judgment JSONL files, with adjudication preserved.
- `docs/improvements/PHASE_7_RESEARCH_BENCHMARKING_AND_VALIDATION.md` (this implementation and results record).

Do not commit API keys, access tokens, private user data or patient-identifiable information. Use public research metadata and synthetic queries only. Respect source terms and licensing when preserving abstracts or passages; if full text cannot be redistributed, preserve stable identifiers and reviewer notes instead.

## 7. Acceptance and exit criteria

Phase 7 is complete only when:

1. The baseline application commit and benchmark version are frozen and recorded.
2. All 50 query fixtures have a documented review outcome (included, revised with rationale, or excluded with rationale).
3. Retrieval captures and answer/claim captures are reproducible and have source/provenance metadata.
4. A meaningful set of queries and claims has independent human judgments; reviewer coverage and missingness are reported.
5. Disagreements are adjudicated or explicitly excluded from primary metrics.
6. Retrieval and claim/citation metrics are calculated from eligible judgments with denominators and limitations.
7. Development and held-out cases are identified and protected from tuning leakage.
8. Category-level weaknesses and a prioritized next-phase backlog are documented.
9. Deterministic evaluation tests, lint, full Vitest suite, production build and TypeScript check pass for any code changes.
10. No unsupported performance, clinical-safety or product-superiority claims are made.

If two reviewers or an authorized live evaluation environment are unavailable, record those criteria as BLOCKED; do not mark the phase complete.

## 8. Initial status

| Item | Status | Evidence / next action |
|---|---|---|
| Repository baseline and current main SHA inspected | PASS | Main at `910f2018f85f0615e2bdf4f23beaf51f10d6c645` |
| 50 benchmark fixtures inspected | PASS | `src/lib/evidence/benchmark.ts`; [structural audit](../../testing/evidence-evaluation/PHASE_7_QUERY_COVERAGE_AUDIT.md) |
| Metric helpers and tests inspected | PASS | `evaluation.ts` and `evaluation.test.ts` |
| Preliminary semantic screening | AI-ASSISTED TRIAGE ONLY | [Preliminary query screening](../../testing/evidence-evaluation/PHASE_7_PRELIMINARY_QUERY_SCREENING.md); human approval remains NOT RUN |
| Reviewer protocol and templates inspected | PASS | `testing/evidence-evaluation/` |
| Gold relevance/claim labels exist | NOT RUN | None currently present; templates contain placeholders |
| Live retrieval capture for all 50 queries | NOT RUN | Requires authorized runtime and a frozen configuration |
| Independent human review | NOT RUN | Requires reviewer participation |
| Adjudication and baseline metrics | NOT RUN | Depends on completed captures and labels |
| Final baseline report | NOT RUN | Depends on evaluation evidence |

## 9. Known risks and controls

- **Reviewer subjectivity:** use independent review, clear rubrics and adjudication.
- **Incomplete candidate pools:** record source failures and pool completeness; avoid overclaiming recall.
- **Time-sensitive literature:** freeze capture date and search settings; do not compare captures from different windows as identical.
- **Abstract-only evidence:** mark details unassessable when the abstract does not support a judgment.
- **Benchmark overfitting:** protect held-out cases and avoid tuning before baseline freeze.
- **System drift:** bind every capture to an exact commit and configuration.
- **Privacy/licensing:** use public/synthetic data and respect redistribution rules.
- **Metric misuse:** distinguish retrieval, claim support, citation completeness and clinical validity.

## 10. Initial benchmark inventory

The structural audit found 50 unique query IDs (EIA-001–EIA-050) across nine categories: intervention 12; etiology/prevalence 6; diagnosis/education 6; medication information 6; guideline/public health 6; trial registry 4; conflicting evidence 4; sparse evidence 3; retrieval edge case 3. The benchmark file blob SHA at the inspected baseline was \`01b1579285be5efed37b50b0c6d02c79aecf16db\`. No missing or duplicate IDs were found. This is only a structural check; semantic review of all questions remains NOT RUN. See [Phase 7 query coverage audit](../../testing/evidence-evaluation/PHASE_7_QUERY_COVERAGE_AUDIT.md).

## 11. Latest repository checkpoint and AI-review handoff

- The Phase 7 documentation foundation was merged through [PR #4](https://github.com/adhishmodi/ai-medical-and-research-assistant/pull/4).
- Current main commit at this checkpoint: `ac0c9d1ef6d8a7853ad2ad73e56660ecfecb8f68`.
- GitHub Actions CI run #467 for that exact main commit completed successfully: [run 53000684800](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/53000684800). This confirms the repository CI workflow only; it does not count as retrieval, answer-quality or human-review evidence.
- The benchmark file remains unchanged at blob SHA `01b1579285be5efed37b50b0c6d02c79aecf16db`.
- A full [human query review worksheet](../../testing/evidence-evaluation/PHASE_7_HUMAN_QUERY_REVIEW_WORKSHEET.md) now lists all 50 exact query fixtures and separate reviewer/adjudication fields. It is blank by design; reviewer completion is still NOT RUN.

**Updated AI-assisted path (2027-01-01):** A structured AI query-screening report now covers all 50 questions using a retrieval-design pass, a scientific-clarity pass and an adjudication pass. It recommends 12 INCLUDE, 36 REVISE and 2 AMBIGUITY-TEST decisions. Both passes were produced by the same AI assistant, so they are not independent model replications or human review. See [AI query review report](../../testing/evidence-evaluation/PHASE_7_AI_QUERY_REVIEW_REPORT.md). The earlier human worksheet remains available as an optional stronger validation step.

**Next gate:** Decide and approve the proposed query revisions, create a versioned benchmark while preserving the original set, then identify an authorized runtime and record exact source/model/retrieval settings in the baseline manifest. Only then capture retrieval candidates and generated answers. No benchmark scores have been calculated.

## 12. AI-assisted evaluation workflow (2027-01-01)

The project will use a staged AI-assisted evaluation workflow to reduce the initial manual workload while preserving traceability:

1. Start with the 12-question pilot in [PHASE_7_AI_ASSISTED_EVALUATION_PILOT.md](../../testing/evidence-evaluation/PHASE_7_AI_ASSISTED_EVALUATION_PILOT.md). It covers all nine categories and gives additional coverage to intervention and retrieval edge cases.
2. Use the [Copilot capture prompt](../../testing/evidence-evaluation/PHASE_7_COPILOT_CAPTURE_PROMPT.md) to create a faithful report from the visible website session, following [the capture template](../../testing/evidence-evaluation/PHASE_7_SYSTEM_CAPTURE_REPORT_TEMPLATE.md). Copilot must not invent metadata, sources or passages.
3. Use a separate AI provider/model and the fixed [independent reviewer prompt](../../testing/evidence-evaluation/PHASE_7_INDEPENDENT_AI_REVIEW_PROMPT.md) to inspect the sources and audit claims.
4. Store the system capture and AI review separately. Record reviewer provider/model and timestamp; mark inaccessible sources as UNVERIFIED.
5. Once the 12-query pilot is complete and the workflow is reliable, apply the same process to all 50 EIA cases.

**Evaluation status:** The pilot question set and templates are READY; no website captures or independent AI reviews have been run yet. AI rubric scores are not human gold labels. Do not call them human-validated, and do not calculate Precision@k/Recall@k/nDCG from answer-level rubric scores. Those ranking metrics still require per-record relevance labels for the evaluated candidate pool. Claim/citation metrics require claim IDs and exact passage-level judgments.

## 13. Change log

- 2026-12-31: Phase 7 started. Audited the current benchmark, metric helpers, tests, annotation templates and reviewer protocol. Added a formal baseline workflow and completed the structural query inventory. No retrieval, ranking, prompt or runtime behavior has been changed in this documentation-first step.
- 2026-12-31: Added the 50-query human review worksheet and recorded the merged documentation checkpoint and successful CI run. Human query approval, runtime capture and evaluation remain pending.
- 2027-01-01: Added AI-assisted query review for all 50 items: 12 INCLUDE, 36 REVISE and 2 AMBIGUITY-TEST. Both passes were performed by one AI assistant; this is provisional AI screening, not independent validation. No benchmark wording or runtime behavior was changed.
- 2027-01-01: Added a 12-question AI-assisted pilot, exact website capture template and independent AI reviewer prompt. No website captures, independent reviews or benchmark metrics have been produced yet.

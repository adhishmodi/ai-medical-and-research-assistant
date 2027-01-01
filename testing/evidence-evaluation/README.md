# Evidence Evaluation — Reviewer Protocol

This workspace contains annotation templates and the rules for creating a human-reviewed evaluation set. It is deliberately separate from the synthetic query fixtures in `src/lib/evidence/benchmark.ts`.

## What exists before annotation

- 50 synthetic query fixtures (EIA-001–EIA-050).
- Expected source-type hints and reviewer notes.
- Deterministic retrieval metric helpers and Phase 4 lexical claim audit.

The benchmark does **not** contain gold article identifiers, relevance grades, semantic support labels or gold citation passage IDs. Do not calculate or publish benchmark performance until those judgments have been collected.

## Files

- `retrieval-judgments.template.jsonl` — query-level retrieval pool and graded evidence relevance.
- `claim-judgments.template.jsonl` — reviewer labels for answer-claim support and exact supporting passage IDs.

Each JSONL file is a template/example record. Copy a record per evaluated query or answer; replace all `REPLACE_*` values. Keep each line valid JSON. Do not add patient data or other personal health information.

## Retrieval relevance rubric

Review the complete candidate pool for a benchmark question, including relevant records that were not highly ranked where feasible. Assign one grade per evidence record:

| Grade | Label | Guidance |
|---:|---|---|
| 0 | Not relevant | Does not answer or materially inform the question. |
| 1 | Marginal | Related topic but weak match to key population, intervention/exposure, comparator, outcome, setting or intent. |
| 2 | Relevant | Directly informs an important part of the question, with limitations or incomplete coverage. |
| 3 | Highly relevant | Directly addresses the question and key concepts/population/outcomes. |

Expected source types in the benchmark are hints, not labels. A guideline is not automatically relevant because the question expects a guideline. Likewise, ranking position and lexical similarity are not evidence of relevance.

Record the exact candidate pool, stable evidence/source identifiers, canonical URL, retrieval timestamp, application commit, reviewer and whether the pool is considered complete. Mark an item unjudged rather than assigning grade 0 when the reviewer cannot assess it.

## Claim-support rubric

For every generated answer claim, inspect the exact cited passage(s) and the source record:

- `supported`: the cited passage(s) substantiate the claim's meaning without material contradiction or unsupported strengthening.
- `unsupported`: cited passage(s) do not substantiate the claim, materially misstate it, or no valid support exists.
- `needs_adjudication`: the relationship is ambiguous; do not include it in primary metrics until adjudicated.

Only use `supported` or `unsupported` in the metric input after adjudication. The template stores reviewer-confirmed `relevantPassageIds`; these are exact passage IDs, not article IDs. An unsupported claim should normally have an empty relevant passage list.

Citation correctness is assessed at passage level. Citation completeness asks whether all material passages identified by reviewers are represented in the system's citation set. A source URL that opens the right article is not enough if the cited passage does not support the claim.

## Review process

1. Freeze the application commit and query set for the evaluation run.
2. Execute the same query against the system and preserve the exact ranked result pool, source metadata and retrieval timestamp.
3. Have two reviewers independently grade relevance and claim support for a meaningful subset where feasible.
4. Resolve disagreements through a documented adjudicator; preserve original labels and record the adjudicated value.
5. Keep development/tuning cases separate from a held-out evaluation subset.
6. Record the number of queries, retrieved records, judged records, claims and citations; list unjudged items and exclusions.
7. Calculate metrics only on the agreed judged set. Do not silently treat unjudged records as irrelevant.
8. Report per-category metrics as well as aggregate metrics when sample sizes permit.

## Metrics

The pure helpers are in `src/lib/evidence/evaluation.ts`:

- `evaluateRanking(rankedIds, judgments, k)`: Precision@k, Recall@k and nDCG@k. It returns `null` without usable labels or if any result in the evaluated top-k pool is unjudged. Precision uses the actual number of unique results returned when fewer than k are available. Recall is relative to the supplied judged relevant pool; it does not prove that the pool is exhaustive.
- `evaluateClaimAudit(audit, judgments)`: reviewer-based claim-support precision, recall and F1; passage citation precision and recall; and the descriptive system unsupported-claim rate. Claim IDs must match the Phase 4 audit IDs. It returns `null` until at least one judgment matches an audited claim.

Metric helpers are arithmetic utilities, not a standalone evaluation runner. They do not fetch evidence, create labels, adjudicate disagreements or independently validate medical content.

## Reporting checklist

Every reported result must include:

- application commit and evaluation date;
- benchmark/query IDs and category;
- source set and retrieval settings;
- judged query/record/claim/citation counts;
- pool completeness and unjudged count;
- reviewer and adjudication procedure;
- metric definitions and k;
- per-category and aggregate results, with limitations;
- whether the dataset was used for tuning or held out.

Do not report a metric as 0 when it was not evaluated. Use `not evaluated` when judgments are absent or insufficient.

## Limitations

- Synthetic query coverage is not equivalent to a representative clinical research workload.
- Reviewer judgments can vary; inter-reviewer disagreement must be disclosed.
- Abstract-only records may not contain enough detail to judge all claims.
- Phase 4 lexical matching is the system under evaluation, not a ground-truth judge. Lexical overlap does not establish semantic entailment.
- This process does not establish clinical safety, scientific truth, clinical utility or regulatory readiness.

 
## Phase 7 execution workflow

### AI-assisted evaluation (recommended pilot workflow)

- [12-question AI-assisted pilot](PHASE_7_AI_ASSISTED_EVALUATION_PILOT.md) — one representative pilot question per benchmark category, plus extra intervention and retrieval edge cases.
- [Copilot capture prompt](PHASE_7_COPILOT_CAPTURE_PROMPT.md) — create a faithful report from the visible website session without inventing missing details.
- [Website capture report template](PHASE_7_SYSTEM_CAPTURE_REPORT_TEMPLATE.md) — preserve the exact answer, returned sources, citations, claim mapping and run metadata.
- [Independent AI reviewer prompt](PHASE_7_INDEPENDENT_AI_REVIEW_PROMPT.md) — fixed rubric and source-verification instructions for a separate AI model/provider.

The AI-reviewed scorecard is provisional AI assessment, not human gold labels. Use the same workflow for the remaining 38 questions only after the pilot process is stable. Keep website captures and independent reviews as separate artifacts. See the pilot document for metric limitations and scaling rules.


- [AI-assisted query review report](PHASE_7_AI_QUERY_REVIEW_REPORT.md) — two rubric-based AI passes plus adjudication for all 50 questions. This is provisional screening by one AI assistant, not independent validation. Review the recommended revisions before freezing a new benchmark version.

- [Human query review worksheet](PHASE_7_HUMAN_QUERY_REVIEW_WORKSHEET.md) — reviewer 1/2 decisions, rationale and adjudication for all 50 benchmark queries. Complete this before retrieval capture.

The detailed phase scope and exit criteria are in [PHASE_7_RESEARCH_BENCHMARKING_AND_VALIDATION.md](../../docs/improvements/PHASE_7_RESEARCH_BENCHMARKING_AND_VALIDATION.md).

1. Copy and complete [phase-7-baseline-manifest.template.json](phase-7-baseline-manifest.template.json). Freeze the application commit, benchmark version, source adapters/settings, date window and capture timestamp.
2. Review EIA-001–EIA-050 for ambiguity, category coverage and terminology. Preserve the original IDs; document any revision or exclusion and its rationale.
3. Execute each included query against the frozen application version. Save the complete ranked candidate pool and source status, not only the top result. Keep stable source identifiers, canonical URLs, rank, metadata, timestamps and commit provenance.
4. Capture the exact generated answer, claim IDs and cited passage IDs. Do not reconstruct or paraphrase the answer after capture.
5. Have reviewers independently grade retrieval relevance and claim support. Preserve individual labels and rationales before adjudication.
6. Adjudicate disagreements and preserve the original labels plus final decision. Mark unassessable items unjudged; never turn missing data into grade 0.
7. Calculate metrics with the existing helpers only after the evaluated top-k pool is fully judged. Report denominators, query/claim counts, excluded and unjudged items, per-category findings and limitations.
8. Complete [PHASE_7_BASELINE_REPORT_TEMPLATE.md](PHASE_7_BASELINE_REPORT_TEMPLATE.md). Keep tuning and held-out subsets separate.

### Capture and review rules

- Use public research metadata and synthetic query inputs. Never include patient-identifiable information, private health data, credentials or tokens.
- Respect publisher and source terms. If a full-text passage cannot be redistributed, retain stable identifiers and reviewer notes rather than copying restricted content into Git.
- Record source failures, empty responses, timeouts and circuit-open events. An incomplete candidate pool must not be described as a complete search.
- Do not compare different systems unless question wording, date window, reviewer rubric and capture conditions are documented.
- Do not report a zero score when evaluation was not possible. Use NOT EVALUATED or BLOCKED.
- These evaluations assess research retrieval and evidence traceability; they do not establish clinical safety, scientific truth or regulatory readiness.

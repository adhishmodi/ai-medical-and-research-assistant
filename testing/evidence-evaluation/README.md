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

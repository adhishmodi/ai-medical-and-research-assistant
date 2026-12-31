# Phase 7 Baseline Evaluation Report

**Status:** NOT RUN — template only  
**Evaluation run ID:** [fill in]  
**Application commit:** [fill in]  
**Benchmark version/hash:** [fill in]  
**Capture date/time (timezone):** [fill in]  
**Environment:** [fill in]

> Do not replace missing results with zero. Use NOT EVALUATED or BLOCKED and explain why.

## 1. Scope and configuration

- Query IDs included:
- Query IDs excluded and reasons:
- Source adapters enabled:
- Search/retrieval settings:
- Generation provider/model (if used):
- Date window:
- Capture environment:
- Source/API availability notes:

## 2. Dataset coverage

| Category | Query count | Captured | Judged | Excluded | Notes |
|---|---:|---:|---:|---:|---|
| intervention | | | | | |
| etiology_prevalence | | | | | |
| diagnosis_education | | | | | |
| medication_information | | | | | |
| guideline_public_health | | | | | |
| trial_registry | | | | | |
| conflicting_evidence | | | | | |
| sparse_evidence | | | | | |
| retrieval_edge_case | | | | | |

## 3. Reviewer process

- Reviewer count and roles:
- Independent review procedure:
- Adjudicator:
- Number of disagreements:
- Agreement statistic (if calculated), method and limitations:
- Unjudged records/claims and reasons:

## 4. Retrieval results

| Metric | Value | Denominator / k | Queries included | Notes |
|---|---:|---|---:|---|
| Precision@5 | NOT EVALUATED | | | |
| Precision@10 | NOT EVALUATED | | | |
| Recall@10 | NOT EVALUATED | | | |
| nDCG@10 | NOT EVALUATED | | | |

State the retrieval-pool completeness rule and whether recall is relative to a complete judged pool.

## 5. Claim and citation results

| Metric | Value | Denominator | Notes |
|---|---:|---|---|
| Claim-support precision | NOT EVALUATED | | |
| Claim-support recall | NOT EVALUATED | | |
| Claim-support F1 | NOT EVALUATED | | |
| Passage citation precision | NOT EVALUATED | | |
| Passage citation recall | NOT EVALUATED | | |
| Descriptive unsupported-claim rate | NOT EVALUATED | | |

## 6. Reliability and coverage

- Source success/empty/unavailable counts:
- Timeouts/circuit-open events:
- Retrieval latency summary:
- Queries with incomplete candidate pools:
- Answer generation failures:

## 7. Category-level findings

[Summarize patterns only where sample sizes support interpretation. Include uncertainty and examples.]

## 8. Highest-priority gaps

| Priority | Finding | Evidence | Proposed follow-up | Phase |
|---|---|---|---|---|
| | | | | |

## 9. Held-out evaluation integrity

- Development query IDs:
- Held-out query IDs:
- Was any held-out item used to tune the system? If yes, explain and invalidate it as held-out.
- Dataset/capture version control:

## 10. Limitations

[Describe synthetic benchmark limits, reviewer variation, incomplete source pools, abstract-only records, temporal drift and any other limitations.]

## 11. Conclusion

[State what the evaluation does and does not establish. Do not claim clinical validity or superiority over another product without a separately approved, reproducible comparative study.]

## 12. Evidence links

- Retrieval captures:
- Answer captures:
- Judgment files:
- Adjudication records:
- CI run:
- Related issues/PRs:

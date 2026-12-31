# Phase 7 — Preliminary Semantic Screening of Benchmark Questions

**Status:** AI-assisted first-pass screening; NOT a human-approved review  
**Benchmark baseline:** `src/lib/evidence/benchmark.ts` at blob SHA `01b1579285be5efed37b50b0c6d02c79aecf16db`  
**Date:** 2026-12-31

## 1. Purpose and limitation

This document records a first-pass editorial screen to help human reviewers prioritize the 50 EIA questions. It is not a scientific review, gold-standard judgment, retrieval result or replacement for independent human review. No benchmark fixture is changed by this document.

The questions should remain frozen for baseline capture unless the team approves a revised benchmark version. Any revision must preserve the original query ID, record the old and new wording, and explain why the change was made.

## 2. Priority review candidates

| Query | First-pass concern | Suggested human review decision |
|---|---|---|
| EIA-045 | “A newly proposed intervention” is not named, so different reviewers may search different topics and retrieve incomparable pools. | Decide whether to use a named emerging intervention or retain as a deliberately unanswerable/underspecified stress test. If retained, do not calculate ordinary relevance metrics without a fixed target. |
| EIA-046 | “A rare disease” is not identified; disease, population and outcomes are unconstrained. | Select a named rare disease and outcome, or explicitly define this as a query-under-specification test. |
| EIA-047 | “An emerging treatment” is not identified; the trial search target cannot be reproduced. | Name a treatment/condition or label the item as an intentional ambiguous-query test with a separate expected behavior. |
| EIA-050 | “Recent” has no defined time window. | Set a fixed publication window (for example, an agreed number of years) before capture and freeze it in the manifest. |
| EIA-019 | “Current guidance” changes over time and the exact guideline jurisdiction is not stated. | Record a capture date and decide whether the benchmark expects global or named-jurisdiction guidance. |
| EIA-031 | “Current public-health sources” is time-sensitive and jurisdiction-dependent. | Freeze the capture date and define whether global or country-specific guidance is expected. |
| EIA-014 | “Global trends” has no defined period or data cut-off. | Agree a time window and record the population/denominator expected for comparison. |
| EIA-016 | Pregnancy anemia prevalence varies by region, trimester, threshold and time. | Decide whether the question is intentionally broad or should specify a region and diagnostic threshold. |
| EIA-027 | “Kidney disease” is broad and can combine different stages and clinical contexts. | Decide whether to specify chronic kidney disease stage/context or preserve a broad drug-safety discovery task. |
| EIA-030 | “Statin medicines” groups multiple medicines and labeling versions. | Define whether the task is class-wide label synthesis or a named drug/label version comparison. |
| EIA-037 | “New treatments” for Parkinson disease is broad and “new” is not time-bounded. | Define the registry date window and whether all phases/statuses are included. |
| EIA-038 | Post-stroke rehabilitation includes many intervention types and outcomes. | Decide whether broad discovery is intentional or define key intervention/outcome criteria. |

## 3. Queries that appear structurally useful

The following items have a reasonably clear search concept or useful test intent on first reading, but still require human confirmation and source review:

- EIA-001–EIA-012: intervention/comparator questions generally identify a population or care setting and an outcome domain.
- EIA-020–EIA-024: diagnostic definitions or evaluation questions have a recognizable target, although current terminology and guideline versions should be checked.
- EIA-025–EIA-026 and EIA-028: official-label questions name a specific medicine and information type; reviewers should record the label source/date.
- EIA-041–EIA-044: disagreement/association questions are suitable for testing heterogeneous findings, but synthesis should avoid implying a single cause of disagreement before inspecting study differences.
- EIA-048: explicit synonym retrieval test.
- EIA-049: explicit population contrast (adults vs adolescents).

This is a triage list, not a PASS classification.

## 4. General controls for the human review

For every question, the human reviewer should record:

1. Whether the question is understandable without additional assumptions.
2. Whether the population, exposure/intervention, comparator, outcome and setting are sufficiently defined for its intended task.
3. Whether any temporal term (“current”, “recent”, “new”, “long-term”) needs an explicit date window.
4. Whether the expected source-type hints match the intended research task.
5. Whether the question is meant to test answerable retrieval, sparse evidence, ambiguity handling or a deliberate edge case.
6. Whether a fixed candidate pool can be created and independently judged.
7. Whether the query belongs in a held-out evaluation subset.

## 5. Recommended handling of ambiguous test cases

Not every ambiguous question must be deleted. Ambiguity can be a legitimate capability test. However, the expected behavior must be specified separately:

- **Answerable research query:** use standard relevance and claim-support metrics.
- **Intentional ambiguity test:** evaluate whether the system asks for clarification or states the missing scope; do not grade retrieval against an undefined target.
- **Sparse-evidence test:** name the topic and define the search boundary, then judge whether the system accurately reports limited evidence.
- **Time-sensitive query:** freeze the capture date and publication/guideline window.

## 6. Next action

A project reviewer should confirm, revise or reject each priority flag and complete the remaining query-by-query review. Do not change the benchmark file or calculate baseline metrics until the reviewed benchmark version and any exclusions are frozen.

# Phase 7 — Initial Benchmark Query Coverage Audit

**Status:** Structural inventory complete; semantic review NOT RUN  
**Application baseline:** `main` at `910f2018f85f0615e2bdf4f23beaf51f10d6c645`  
**Benchmark file:** `src/lib/evidence/benchmark.ts`  
**Benchmark blob SHA:** `01b1579285be5efed37b50b0c6d02c79aecf16db`  
**Audit date:** 2026-12-31

## 1. Structural integrity

| Check | Result |
|---|---|
| Query fixtures found | 50 |
| Unique query IDs | 50 |
| ID range | EIA-001–EIA-050 |
| Missing/duplicate IDs | None found |
| Category labels | 9 |
| Query questions | 50 |
| Gold relevance labels | Not present |
| Gold article/passage IDs | Not present |

This is a structural inventory, not a judgment that the questions are clear, current, representative or scientifically complete.

## 2. Category distribution

| Category | Count | Query IDs |
|---|---:|---|
| Intervention | 12 | EIA-001–EIA-012 |
| Etiology / prevalence | 6 | EIA-013–EIA-018 |
| Diagnosis / education | 6 | EIA-019–EIA-024 |
| Medication information | 6 | EIA-025–EIA-030 |
| Guideline / public health | 6 | EIA-031–EIA-036 |
| Trial registry | 4 | EIA-037–EIA-040 |
| Conflicting evidence | 4 | EIA-041–EIA-044 |
| Sparse evidence | 3 | EIA-045–EIA-047 |
| Retrieval edge case | 3 | EIA-048–EIA-050 |
| **Total** | **50** | |

## 3. Initial coverage observations

- Intervention questions make up 12/50 (24%) of the fixture set.
- Six categories contain six questions each: etiology/prevalence, diagnosis/education, medication information and guideline/public health are each 12% of the set.
- Trial registry and conflicting-evidence categories each contain four questions (8% each).
- Sparse-evidence and retrieval-edge-case categories each contain three questions (6% each).
- This distribution is a property of the current synthetic benchmark; it is not evidence of the distribution of real user queries or biomedical literature.

## 4. Required semantic review (not yet completed)

For each query, reviewers still need to assess:

1. Is the question unambiguous and answerable as written?
2. Does it specify the population, intervention/exposure, comparator and outcome where needed?
3. Is the wording current, including terminology that may have changed?
4. Does the question imply a causal relationship that the evidence may only support as an association?
5. Are expected source-type hints reasonable, and are they clearly treated as hints rather than gold labels?
6. Is the query duplicative of another benchmark item?
7. Does the question require current guidance or a date-sensitive evidence window?
8. Is the query suitable for retrieval evaluation, claim-support evaluation, or both?

Record any recommended revision or exclusion with its rationale. Preserve original IDs and the original benchmark version. Do not edit the benchmark fixtures during the baseline run without freezing a new version and documenting the change.

## 5. Next actions

- [ ] Complete semantic review of all 50 questions.
- [ ] Decide whether a stratified development/held-out split is needed and freeze IDs before tuning.
- [ ] Confirm authorized runtime access and source configuration.
- [ ] Capture ranked retrieval pools for the frozen query set.
- [ ] Capture answer claims and cited passage IDs.
- [ ] Begin independent reviewer annotation.

## 6. Limitations

The structural audit does not validate the scientific content of any answer, assess source relevance, measure retrieval performance, or establish clinical safety. No benchmark metrics are calculated in this report.

# Consensus-Level Improvement Roadmap
## AI Medical & Research Assistant

**Status:** Active strategic roadmap  
**Baseline:** Evidence Intelligence Phases 0–6  
**Current phase:** Phase 7 — Research Benchmarking and Validation  
**Owner:** Project team  
**Last updated:** 2026-12-31

---

## 1. Purpose

This roadmap defines the next improvement programme after completion of the initial feasibility analysis, literature survey and Evidence Intelligence Phases 0–6.

The objective is to develop a dependable medical and biomedical research assistant with strong literature discovery, evidence-grounded answers, transparent citations, scientific evidence appraisal and useful research workflows.

Consensus is a product reference for research discovery and synthesis. The project should learn from relevant capabilities without claiming feature parity or copying proprietary behavior. Our focus remains biomedical and medical research, with clear educational-use and medical-safety boundaries.

**Important:** A feature marked implemented is not automatically validated. Research-quality claims require reproducible, human-reviewed evaluation. A successful CI run proves only the automated checks that ran.

## 2. Baseline

The repository already contains implementation and documentation for:

- Phase 0 — evidence contracts and baseline.
- Phase 1 — source adapters, Europe PMC and license-aware PMC access.
- Phase 2 — query planning, query expansion and hybrid retrieval.
- Phase 3 — structured extraction and study comparison.
- Phase 4 — evidence-first generation and claim-level citation traceability.
- Phase 5 — evaluation metric helpers and reviewer annotation protocol.
- Phase 6 — source reliability and circuit breaking.

These phases form the implementation baseline. Do not restart or duplicate them without a documented defect or evaluation finding.

The 50 EIA benchmark questions are synthetic query fixtures. They are not gold-standard relevance labels, validated answers or evidence of performance.

## 3. Improvement phases

| Phase | Focus | Main deliverables | Exit evidence |
|---|---|---|---|
| 7 | Research benchmarking and validation | Frozen benchmark protocol, retrieval captures, human judgments, baseline report and prioritized gaps | Reproducible reviewed metrics with counts, limitations and held-out separation |
| 8 | Semantic evidence verification | Claim-to-passage support assessment, contradiction detection, numerical/population consistency and safe abstention | Reviewer-judged semantic support and citation metrics |
| 9 | Scientific evidence quality assessment | Study-design-aware appraisal, risk-of-bias indicators and certainty/limitations reporting | Validated extraction/appraisal rubric and reviewer agreement |
| 10 | Advanced research discovery | Selective scholarly/trial sources, structured search filters and coverage diagnostics | Source contract tests, deduplication, licensing checks and retrieval evaluation |
| 11 | Research synthesis and consensus analysis | Study-level agreement/disagreement, outcome-aware synthesis and evidence-gap summaries | Reviewer-validated synthesis cases; no misleading single-score certainty |
| 12 | Research workspace | Saved searches, paper collections, reading lists, exports and follow-up research | End-to-end workflow, authorization, privacy and usability tests |
| 13 | Reliability and release validation | Full system, security, accessibility, deployment and comparative evaluation | Release checklist, defect closure and reproducible final report |

Phase 10 source selection must be driven by coverage gaps found in Phase 7. Do not add sources solely to increase source count.

## 4. Cross-phase principles

1. **Evidence before features:** prioritize weaknesses demonstrated by benchmark results or user testing.
2. **Traceability:** preserve stable source IDs, canonical URLs, provenance and exact passage identifiers.
3. **No fabricated certainty:** distinguish no evidence, conflicting evidence, low-certainty evidence and strong consistent evidence.
4. **Study-aware appraisal:** do not treat journal reputation, citation count or study design alone as proof of quality.
5. **Clinical boundaries:** the product is educational and research-oriented, not a diagnostic or treatment decision system.
6. **Privacy:** use synthetic or public research data for testing; never commit patient-identifiable information.
7. **Reproducibility:** record commit SHA, source settings, timestamps, dataset version, reviewer and metric definitions.
8. **Independent evaluation:** keep development/tuning cases separate from held-out evaluation cases.
9. **Incremental changes:** inspect existing modules and tests before adding new abstractions.
10. **Honest reporting:** report blocked, unjudged and not-evaluated results explicitly.

## 5. Phase workflow

Each phase follows the same lifecycle:

1. Inspect the current default branch, relevant code, tests, deployment configuration and documentation.
2. Write or update a detailed phase plan before implementation.
3. Identify reusable modules and explicit non-goals.
4. Implement in a dedicated branch with small, reviewable changes.
5. Add deterministic tests using synthetic fixtures and mocked external boundaries.
6. Run frozen dependency installation, lint, tests, production build and type check.
7. Verify the GitHub Actions result on the exact final commit.
8. Perform authorized runtime/UAT checks where applicable; do not infer them from CI.
9. Update phase documentation, test cases and execution log.
10. Record known limitations and satisfy the phase exit criteria before proceeding.

## 6. Comparative evaluation policy

Comparisons with Consensus, MedWhy or other assistants must use the same questions, comparable time windows, documented prompts, and consistent reviewer rubrics. Preserve each system's exact response and sources where terms permit.

Do not compare a single anecdotal response or a changing product feature list as if it were a benchmark. Separate:
- retrieval relevance and coverage;
- claim support and citation correctness;
- study extraction accuracy;
- evidence synthesis quality;
- latency and availability;
- usability and workflow completeness.

Do not publish unsupported claims such as "better than Consensus" or a percentage accuracy figure without a documented, reproducible evaluation.

## 7. Current priority

**Phase 7 is the active phase.** The first task is to establish a trustworthy baseline using the existing EIA-001–EIA-050 query set and the Phase 5 annotation/evaluation infrastructure.

The baseline must be measured before changing retrieval weights, prompts or source coverage. If the available runtime or reviewers are not available, record the affected activity as BLOCKED or NOT RUN rather than substituting guessed results.

## 8. Related documentation

- [Evidence Intelligence Architecture](EVIDENCE_INTELLIGENCE_ARCHITECTURE.md)
- [Phase 0 — Baseline and Contracts](PHASE_0_BASELINE_AND_CONTRACTS.md)
- [Phase 1 — Source Adapters and Diversity](PHASE_1_SOURCE_ADAPTERS_AND_DIVERSITY.md)
- [Phase 2 — Query Expansion and Hybrid Retrieval](PHASE_2_QUERY_EXPANSION_AND_HYBRID_RETRIEVAL.md)
- [Phase 3 — Structured Extraction and Study Comparison](PHASE_3_STRUCTURED_EXTRACTION_AND_STUDY_COMPARISON.md)
- [Phase 4 — Evidence-First Generation and Claim Citations](PHASE_4_EVIDENCE_FIRST_GENERATION_AND_CLAIM_CITATIONS.md)
- [Phase 5 — Evaluation and Quality Measurement](PHASE_5_EVALUATION_AND_QUALITY_MEASUREMENT.md)
- [Phase 6 — Source Reliability and Operational Resilience](PHASE_6_SOURCE_RELIABILITY_AND_OPERATIONAL_RESILIENCE.md)
- [Phase 7 — Research Benchmarking and Validation](PHASE_7_RESEARCH_BENCHMARKING_AND_VALIDATION.md)
- [Evidence evaluation reviewer protocol](../../testing/evidence-evaluation/README.md)

# Testing Workspace

This folder is the central record for testing planned and performed for the AI Medical and Research Assistant CP2 project.

Testing is a major project workstream because the Capstone Project–II syllabus (2CEIT605) explicitly calls for test suites, system integration testing, user acceptance testing, edge-case testing and proper documentation.

## Rules

1. Record planned tests before execution.
2. Never mark a test as passed until it has actually been executed and its evidence reviewed.
3. Record the exact commit SHA and cloud environment for each execution.
4. Use synthetic inputs only. Never upload real patient records or personal health information.
5. Link defects to GitHub issues or pull requests where possible.
6. Re-run affected tests after fixes and record the retest separately.
7. UI tests may use clearly labeled mock data; this does not count as backend integration evidence.
8. CI results are automated evidence, not a substitute for manual UAT and edge-case testing.
9. The repository CI package manager is Bun; use the committed `bun.lock` with `bun install --frozen-lockfile`.

## Files

- [TEST_PLAN.md](TEST_PLAN.md) — test levels, approach, environments and exit criteria.
- [TEST_CASES.md](TEST_CASES.md) — planned test-case inventory with IDs and expected results.
- [TEST_EXECUTION_LOG.md](TEST_EXECUTION_LOG.md) — chronological record of actual test runs.
- [BUG_REPORT_TEMPLATE.md](BUG_REPORT_TEMPLATE.md) — consistent defect-report format.

## Status definitions

- **NOT RUN** — planned but not executed.
- **PASS** — executed and expected result observed.
- **FAIL** — executed and actual result differs from expected result.
- **BLOCKED** — cannot execute because a dependency/environment is unavailable.
- **NOT APPLICABLE** — formally excluded from the approved scope, with a reason recorded.

Do not use PASS as a placeholder for expected behavior.

## Phase B execution order

The repository contained 31 Vitest test files after Phase 2. Phase 3 adds dedicated extraction and study-comparison test files; Phase 4 adds claim-audit tests, bringing the suite to 34 Vitest test files. The Evidence Intelligence baseline includes a 50-question synthetic retrieval benchmark in `src/lib/evidence/benchmark.ts` and shared evidence contracts in `src/lib/evidence/types.ts`. The benchmark fixtures are not gold relevance labels: human review is required before computing precision, recall or nDCG. Phase 1 adapter tests cover source isolation, retry behavior, cross-source deduplication and PMC license gating. Phase 1 CI run 52335367369 passed on commit `801eb5e51ee54fe5d9c47fc07f97d886ef641239` (28 files / 115 tests). Phase 2 CI run 52337699220 passed on commit `83d5c2a3bd287230788c1f97fd2ae423d72a35d4` (31 files / 129 tests, lint, production build and TypeScript check). Run `bun run lint`, `bun run test` and `bun run build` from a clean checkout for subsequent changes, then record the exact commit SHA, environment and output in TEST_EXECUTION_LOG.md. Use mocked provider/database boundaries and synthetic user/document fixtures; do not use live credentials or patient data.


## Evidence Intelligence evaluation workspace

The 50 EIA benchmark questions remain synthetic query fixtures, not gold labels. Phase 5 adds reviewer annotation templates and a rubric under [evidence-evaluation](evidence-evaluation/README.md), plus tested helpers for retrieval and claim/citation metrics. Do not publish benchmark scores until a human-reviewed, adjudicated dataset exists. Unjudged results must not be silently treated as irrelevant; CI tests metric arithmetic only and does not establish clinical accuracy.


## Evidence Intelligence Phase 6 reliability

Phase 6 adds a process-local circuit breaker per evidence adapter. It opens after two consecutive failed source retrieval batches, skips requests for a 30-second cooldown, and closes after a successful response (including an empty result). Both adapter orchestration paths are covered by tests. Healthy adapters continue when another source is open. This state is not shared across serverless instances or cold starts. See [Phase 6 implementation report](../docs/improvements/PHASE_6_SOURCE_RELIABILITY_AND_OPERATIONAL_RESILIENCE.md).

 
## Phase 7 — Research benchmarking and validation

Phase 7 uses the existing 50 EIA query fixtures and Phase 5 reviewer/evaluation infrastructure to establish a reproducible baseline before retrieval, ranking or prompt tuning. The 50 questions are synthetic query fixtures, not gold labels. Capture the exact application commit, benchmark version, source settings, timestamps, ranked candidate pools, answer claims and passage IDs. Obtain independent reviewer judgments and adjudicate disagreements before calculating metrics.

- [Phase 7 plan](../docs/improvements/PHASE_7_RESEARCH_BENCHMARKING_AND_VALIDATION.md)
- [Baseline manifest template](evidence-evaluation/phase-7-baseline-manifest.template.json)
- [Baseline report template](evidence-evaluation/PHASE_7_BASELINE_REPORT_TEMPLATE.md)
- [Initial query coverage audit](evidence-evaluation/PHASE_7_QUERY_COVERAGE_AUDIT.md)
- [Preliminary semantic screening](evidence-evaluation/PHASE_7_PRELIMINARY_QUERY_SCREENING.md) — AI-assisted triage only; human confirmation remains required.
- [Reviewer protocol and metrics](evidence-evaluation/README.md)
- [12-question AI-assisted pilot](evidence-evaluation/PHASE_7_AI_ASSISTED_EVALUATION_PILOT.md)
- [Website capture report template](evidence-evaluation/PHASE_7_SYSTEM_CAPTURE_REPORT_TEMPLATE.md)
- [Independent AI reviewer prompt](evidence-evaluation/PHASE_7_INDEPENDENT_AI_REVIEW_PROMPT.md)

Planned evaluation cases EVAL-001–EVAL-006 are listed in [TEST_CASES.md](TEST_CASES.md). They remain NOT RUN until their evidence is recorded. Do not claim clinical accuracy, clinical safety or superiority over another research assistant from these metrics.

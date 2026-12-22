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

The repository currently has nine Vitest test files. Start by capturing the exact baseline test count and results, then implement missing unit/API contract cases listed in TEST_CASES.md. New UNIT-* and API-* cases are planned and remain NOT RUN until execution evidence is recorded. Use mocked provider/database boundaries and synthetic user/document fixtures; do not use live credentials or patient data.

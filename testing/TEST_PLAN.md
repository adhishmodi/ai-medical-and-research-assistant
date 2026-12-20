# CP2 Test Plan — AI Medical and Research Assistant

**Status:** Initial plan; test execution has not been claimed.

## 1. Objectives

Verify that the delivered system satisfies approved CP1 SRS requirements and CP2 project expectations for correctness, usability, reliability, safety, source transparency and integration.

## 2. Syllabus alignment

The CP2 syllabus (2CEIT605) specifies rigorous testing, development of test suites, system integration testing, user acceptance testing, edge-case testing and proper documentation. This plan provides a place to plan, execute and retain that evidence.

## 3. Test levels

| Level | Purpose | Typical evidence |
|---|---|---|
| UI/component | Validate individual UI components, validation and state rendering | Test output, screenshots, accessibility findings |
| Unit | Validate isolated functions such as input validation, routing, chunking and schema checks | Vitest results |
| Integration | Validate contracts between server, retrieval, AI providers and database | Test output, fixtures, logs with secrets removed |
| System | Validate complete user workflows across frontend and backend | Cloud preview/deployment run record |
| User acceptance | Confirm that user-facing requirements meet intended needs | Scenario checklist and reviewer feedback |
| Edge/negative | Validate invalid input, outages, empty results and unusual conditions | Test case result and defect reference |
| Regression | Re-run tests affected by a code or configuration change | Linked execution record |

## 4. Execution environment and project constraint

Project validation is to be performed through GitHub Actions, Vercel preview/cloud environments and other approved cloud tooling. Do not require local development or local test execution as part of this workflow.

For each run record:
- Environment and URL (never include credentials or tokens).
- Branch and exact commit SHA.
- Workflow run link or deployment reference.
- Test IDs executed.
- Actual result and evidence link.
- Defect IDs and retest status.

Use synthetic data only. Keep secrets in approved environment-variable stores.

## 5. Automation and CI

The repository CI workflow currently runs:
- `npm ci` — deterministic dependency installation.
- `npm run lint` — ESLint.
- `npm test` — Vitest.
- `npm run build` — production build and TypeScript check.

A green CI run verifies these automated gates only. It does not establish that all UI, integration, UAT, security or medical-safety scenarios have passed.

## 6. Test data

Use synthetic medical/research questions and non-identifying sample documents. Use controlled fixtures for upstream source/provider/database errors. Never commit API keys, access tokens, service-role keys, real user credentials or patient-identifiable data.

## 7. Entry criteria

- The feature and requirement are approved.
- Expected behavior is written.
- Test environment is available.
- Required test data is synthetic and prepared.
- Build/deployment commit is identifiable.

## 8. Exit criteria

- All mandatory test cases have a recorded status.
- All critical failures have been fixed and retested or explicitly accepted by the project guide/team.
- UI acceptance scenarios are recorded separately from backend integration results.
- No critical safety, privacy, authorization or data-integrity defect remains open.
- Skipped/blocked tests and known limitations are documented.

## 9. Traceability

Use IDs in `TEST_CASES.md` and link them to requirement IDs when the requirements traceability matrix is finalized. Record each actual execution in `TEST_EXECUTION_LOG.md`. Keep test cases stable; create a new execution record rather than overwriting previous results.

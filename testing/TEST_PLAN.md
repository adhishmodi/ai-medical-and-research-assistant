# CP2 Test Plan — AI Medical and Research Assistant

**Status:** Active. Planned cases and actual executions are tracked separately in [TEST_CASES.md](TEST_CASES.md) and [TEST_EXECUTION_LOG.md](TEST_EXECUTION_LOG.md).

## 1. Objectives

Verify that the delivered system satisfies approved CP1 SRS requirements and CP2 project expectations for correctness, usability, reliability, safety, source transparency and integration.

## 2. Syllabus alignment

The CP2 syllabus (2CEIT605) specifies rigorous testing, development of test suites, system integration testing, user acceptance testing, edge-case testing and proper documentation. This plan provides a place to plan, execute and retain that evidence.

## 3. Test levels

| Level | Purpose | Typical evidence |
|---|---|---|
| UI/component | Validate individual UI components, validation and state rendering | Test output, screenshots, accessibility findings |
| Unit | Validate isolated functions such as input validation, routing, chunking and schema checks | Vitest results |
| API/contract | Validate request/response schemas, status codes, headers and authorization boundaries | Sanitized HTTP/test output |
| Integration | Validate contracts between server, retrieval, AI providers and database | Test output, fixtures, logs with secrets removed |
| System | Validate complete user workflows across frontend and backend | Cloud preview/deployment run record |
| User acceptance | Confirm that user-facing requirements meet intended needs | Scenario checklist and reviewer feedback |
| Edge/negative | Validate invalid input, outages, empty results and unusual conditions | Test case result and defect reference |
| Security | Validate authentication, authorization, data isolation and secret handling | Sanitized request/response evidence and review notes |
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

Use synthetic data only. Keep secrets in approved environment-variable stores. Redact authorization headers, cookies, API keys, passwords, tokens and personal data from all evidence.

## 5. Automation, package manager and CI

**Repository package-manager baseline:** Bun, because the repository commits `bun.lock` and does not commit `package-lock.json`. CI must use the committed Bun lockfile in frozen mode. Do not use `npm ci` unless a package-lock is deliberately adopted and committed as the team's package-manager decision.

The CI quality job is expected to run, in order:
1. Checkout the exact commit.
2. Set up Node.js 24 (matching the Vercel project's configured Node runtime) and Bun.
3. `bun install --frozen-lockfile` — deterministic dependency installation from `bun.lock`.
4. `bun run lint` — ESLint.
5. `bun run test` — Vitest.
6. `bun run build` — Vite production build and TypeScript check.

A green CI run verifies only the gates that actually ran. It does not establish that UI, live API integration, UAT, security or medical-safety scenarios have passed.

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

## 9. Phase A infrastructure checks

| Check | Required evidence | Status before new CI run |
|---|---|---|
| Package manager/lockfile consistency | Workflow uses frozen Bun install against committed `bun.lock`; no npm lockfile ambiguity | PASS — RUN-20261221-002 |
| Clean dependency installation | Successful `bun install --frozen-lockfile` in GitHub Actions | PASS — RUN-20261221-005 |
| Lint | Successful CI lint step | PASS — RUN-20261221-005 (8 warnings, 0 errors) |
| Automated tests | Successful CI Vitest step | PASS — RUN-20261221-005 (9 files / 36 tests; cleanup warning noted) |
| TypeScript and production build | Successful CI build step | PASS — RUN-20261221-005 |
| Environment documentation | Every supported variable has a documented purpose, required/optional status and secret handling | PASS — RUN-20261221-004 (static source-to-doc review) |
| Vercel install-command consistency | Project setting and deployment logs use `bun install --frozen-lockfile` | PASS — RUN-20261221-003 |
| Vercel deployment smoke test | Accessible deployment; home route and `/api/health` checked with sanitized result | BLOCKED — manual authorized browser access required |

## 10. Traceability and evidence

Use stable IDs in `TEST_CASES.md` and link them to requirement IDs when the requirements traceability matrix is finalized. Record each actual execution in `TEST_EXECUTION_LOG.md`. Keep test cases stable; create a new execution record rather than overwriting previous results.

Every executed case must record:
- Unique test ID and objective.
- Preconditions and synthetic test data.
- Reproducible test steps.
- Expected and actual results.
- Status: NOT RUN / PASS / FAIL / BLOCKED.
- Environment, branch and exact commit SHA.
- Evidence link or artifact reference.
- Defect reference and retest linkage, when applicable.

Do not mark a test PASS based on source-code inspection, an expected result, an inaccessible deployment or a mock-only UI demonstration.

## 11. Phase B — Unit and API/contract test execution sequence

The current repository contains nine Vitest files covering citations, health configuration, authentication/store basics, document processing, query routing, RAG chunking, embeddings, RAG selection/evaluation and Supabase vector access. The initial review found no dedicated API route contract test files. Existing tests are useful implementation evidence but do not by themselves validate HTTP route contracts.

Prioritize Phase B:
1. Run and baseline the existing suite on the current branch-head commit; capture exact test counts and output.
2. Unit gaps: AI provider selection/error handling; session expiry/stable signing secret; conversation ownership/isolation; valid and malformed document extraction; embedding response shape and dimensions.
3. API contracts: chat stream validation/SSE; evidence search validation and partial upstream failure; registration/login; session and role authorization; conversation CRUD ownership; document upload and analysis; admin operations; health response redaction.
4. Failure paths: mocked provider timeout/rate-limit, Supabase outage, malformed provider payload and disconnected stream.
5. Regression: run all tests, lint and production build after each fix.

The new UNIT-001 through UNIT-005 and API-001 through API-012 cases are NOT RUN. Implement incrementally, avoid real provider calls, and preserve previous execution records.

### Phase B progress — embedding response validation

UNIT-005 is now PASS. The embedding client previously accepted any non-empty vector without checking its length or element values, despite the configured pgvector schema requiring 768 dimensions. The client now rejects vectors with the wrong length or non-finite values. Regression tests cover valid 768-dimensional output, wrong-length output and invalid values. Evidence: RUN-20261221-006.

Remaining Phase B cases UNIT-001–UNIT-004 and API-001–API-012 remain NOT RUN. The Vitest process cleanup warning also remains under investigation.

### Phase B progress — AI provider configuration

UNIT-001 is PASS. Added deterministic unit tests for absent credentials, all four configured providers, provider ordering, model overrides/defaults and blank credentials. The tests do not call live provider APIs. Evidence: RUN-20261221-007. The suite now has 10 test files and 41 passing tests. UNIT-002–UNIT-004 and API-001–API-012 remain NOT RUN.

### Phase B progress — session token tests

UNIT-002 is PASS. Added tests proving expired but correctly signed tokens are rejected and tokens signed with a configured stable secret are rejected after the configured secret changes. Evidence: RUN-20261221-008. The suite now has 10 files and 43 passing tests. UNIT-003–UNIT-004 and API-001–API-012 remain NOT RUN.

### Phase B progress — conversation store isolation

UNIT-003 is PASS for store-level list isolation and record independence. Added a synthetic two-user test proving each user sees only their own conversation list and one user's rename/delete does not affect the other's record. API-level cross-user route authorization remains API-007 and is NOT RUN. Evidence: RUN-20261221-009. The suite now has 10 files and 44 passing tests.

### Phase B progress — health API contract

API-011 is PASS after a test-harness correction. The first attempt (RUN-20261221-010) executed its assertions but failed the production build because the test file was discovered as a route and the handler type was too broad. The test was moved to the route-ignored filename prefix and the handler type narrowed. Retest RUN-20261221-011 passed. The suite now has 11 files and 46 passing tests. UNIT-004 and API-001–API-010, API-012 remain NOT RUN.

### Phase B progress — document extraction boundaries

UNIT-004 is PASS. Tests now exercise a generated one-page text PDF, TXT normalization (NUL removal and repeated-newline collapse), unreadable short text, Markdown extraction/ranking, spoofed PDF, unsupported extension, empty and oversized uploads, exact 10 MB acceptance and non-finite size rejection. The first CI attempt failed only on Prettier formatting and is preserved as RUN-20261221-012; the corrected retest RUN-20261221-013 passed. The suite now has 11 files and 49 passing tests. MIME spoofing and multipart API validation remain API-008 and NOT RUN.

### Phase B progress — chat stream validation

API-001 is PASS after correcting one Prettier formatting issue. The route contract test invokes the actual POST handler with malformed JSON, missing/empty/short questions and a question above MAX_QUESTION_LENGTH; each returned 400 with the expected error payload. Evidence: RUN-20261221-015. The suite now has 12 files and 52 passing tests. Valid request SSE streaming/cancellation remains API-002 and NOT RUN.


### Phase B progress — chat streaming and evidence search

API-002 and API-003 are PASS. Added route-level tests for valid SSE stage/delta/complete frames, headers, pipeline error framing and request abort propagation; evidence search now tests malformed JSON, query boundaries, whitespace normalization, limit clamping and partial upstream failure without fabricated sources. The initial formatting, assertion and exact-optional-property failures are retained in RUN-20261222-016 through RUN-20261222-019. Retest RUN-20261222-020 passed all CI gates with 58 tests across 14 files.

### Phase B progress — registration and login

API-004 and API-005 are PASS. Synthetic in-memory route tests cover malformed/invalid registration, self-registration role escalation protection, duplicate registration, password-hash redaction, invalid credentials, deactivated accounts, successful login and session verification. RUN-20261222-021 passed all CI gates with 63 tests across 15 files. At that checkpoint API-006 through API-010 and API-012 were not yet executed; subsequent sections record their later passing runs. API-011 remains PASS. Manual Vercel runtime smoke test CI-005 remains BLOCKED pending authorized browser access.


### Phase B progress — conversation ownership and document upload

API-006, API-007 and API-008 are PASS. Added protected-route tests for missing/malformed sessions, conversation owner CRUD and cross-user isolation, multipart upload authorization, extension/MIME validation, spoofed PDF rejection and valid synthetic TXT upload. The upload validator now rejects known MIME/extension mismatches while allowing generic octet-stream files to be checked by content extraction. The first lint attempt is retained as RUN-20261222-022; retest RUN-20261222-023 passed 69 tests across 17 files and all CI gates.

### Phase B progress — admin authorization and RAG evaluation

API-010 and API-012 are PASS. Tests cover anonymous/standard-user denial, deterministic RAG evaluation for admin, invalid roles, last-active-admin protection and permitted role change when another active administrator remains. RUN-20261222-024 passed 72 tests across 18 files and all CI gates.

### Phase B progress — document analysis

API-009 is PASS. Tests cover invalid question validation, cross-user denial, owner question answering with extractive chunk citations, empty-document 422 and unavailable summarization 503. The initial lint failure is preserved as RUN-20261222-025; retest RUN-20261222-026 passed 74 tests across 19 files and all CI gates.

All automated UNIT-001–UNIT-005 and API-001–API-012 cases are now marked PASS with execution evidence. CI-005 (live Vercel home/health smoke test) remains BLOCKED pending manual authorized browser access; automated CI does not substitute for that runtime check.


### Subcase coverage notes — 2026-12-22

The automated case IDs UNIT-001–UNIT-005 and API-001–API-012 have passing evidence for the executed acceptance paths. The following optional/extended subcases remain follow-up work and must not be inferred as passed: API-003 year/study-type/RAG-option normalization; API-004 display-name/password boundary variants; API-005 malformed JSON and missing/invalid email variants; API-008 non-multipart and empty/oversized multipart route variants (file-size boundaries are covered by UNIT-004); API-009 over-limit question and live provider-timeout behavior; API-010/API-012 independent audit-log content assertions. CI-005 remains blocked pending authorized manual Vercel home and health-route verification.

 
## 12. Phase 7 — Research benchmarking and validation

Phase 7 establishes a measured baseline for the Evidence Intelligence pipeline before retrieval/ranking/prompt tuning. Use the existing EIA-001–EIA-050 synthetic query fixtures and Phase 5 reviewer protocol. The benchmark questions are not gold labels; all relevance and claim-support metrics require human judgments.

### Evaluation controls

- Freeze and record application commit, benchmark version, source adapters/settings, retrieval limits, generation model and capture timestamp.
- Preserve complete ranked candidate pools, source provenance, stable identifiers and source failure/empty/unavailable status.
- Preserve exact generated answers, claim IDs and cited passage IDs.
- Use independent reviewers and adjudicate disagreements while retaining original labels.
- Keep development and held-out cases separate; do not tune against held-out cases.
- Report denominators, unjudged items, incomplete pools, exclusions and category-level results.
- Do not interpret retrieval/citation metrics as clinical accuracy or clinical safety.

See [Phase 7 plan](../docs/improvements/PHASE_7_RESEARCH_BENCHMARKING_AND_VALIDATION.md) and [reviewer protocol](evidence-evaluation/README.md).

### Phase 7 exit criteria

A baseline report must be reproducible from a frozen commit and dataset, include human-reviewed retrieval and claim/citation judgments, disclose reviewer disagreement and missingness, and document prioritized quality gaps. If runtime access or reviewers are unavailable, record the work as BLOCKED or NOT RUN.

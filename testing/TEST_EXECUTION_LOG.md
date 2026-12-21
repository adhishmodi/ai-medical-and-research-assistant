# Test Execution Log

This file is append-only in spirit: add a new dated record for each execution. Do not erase earlier failures when a fix passes.

## Execution records

### RUN-20261221-001 — Latest GitHub Actions automated quality gate

- **Date/time (timezone):** 2026-12-21 21:16 IST (approx.; GitHub run created at 15:46:54 UTC)
- **Environment:** GitHub Actions, `ubuntu-latest`, Node.js 22
- **Environment URL or workflow run:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50837944851
- **Branch:** `main`
- **Commit SHA:** `d4c20b08a17f89b7bd4460d156aca53b4cedc002`
- **Test IDs executed:** CI-002, CI-003, CI-004
- **Preconditions:** GitHub Actions checked out the commit and installed dependencies using the workflow's `npm install` step.
- **Synthetic test data:** Automated Vitest fixtures; no patient data used.
- **Expected result:** Lint, automated test suite and production build/type-check complete successfully.
- **Actual result:** Dependency installation, lint, test and production build/type-check steps all completed successfully.
- **Overall status:** PASS (for CI-002, CI-003 and CI-004 only)
- **Evidence:** Successful quality job and all steps: https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50837944851
- **Defect/issue link:** Not raised in this run.
- **Retest of:** Initial automated baseline; no prior failed run linked.
- **Reviewer:** Automated GitHub Actions
- **Notes:** This does not verify manual UI, system integration, UAT, live external providers, Supabase-backed persistence, security scenarios or Vercel preview. CI-001 remains NOT RUN because the test case expects `npm ci`, but the workflow runs `npm install` and the repository has `bun.lock` without `package-lock.json`. CI-005 (Vercel preview smoke test) remains NOT RUN.

## Record template

Copy this section for each test run:

### RUN-YYYYMMDD-001 — Short description

- **Date/time (timezone):**
- **Environment:** GitHub Actions / Vercel Preview / other approved cloud environment
- **Environment URL or workflow run:**
- **Branch:**
- **Commit SHA:**
- **Test IDs executed:**
- **Preconditions:**
- **Synthetic test data:**
- **Expected result:**
- **Actual result:**
- **Overall status:** PASS / FAIL / BLOCKED
- **Evidence:** workflow URL, deployment URL, screenshots or sanitized logs
- **Defect/issue link:**
- **Retest of:** (if applicable)
- **Reviewer:**
- **Notes:**

## Important

A CI pass applies only to the automated checks that ran. Record manual UI review, system integration, UAT and edge-case testing as separate execution records.

### RUN-20261221-002 — Frozen Bun CI quality gate

- **Date/time (timezone):** 2026-12-21 21:54 IST (GitHub run created at 2026-12-21 16:23:42 UTC; completion observed shortly afterward).
- **Environment:** GitHub Actions, `ubuntu-latest`, Node.js 24 and Bun.
- **Environment URL or workflow run:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50845348665
- **Branch:** `test/phase-a-bun-ci` (pull request #3; base `main`).
- **Commit SHA:** `50cc88fe7c904281f20a5a37f1eb11958c39875c`.
- **Test IDs executed:** CI-001, CI-002, CI-003, CI-004.
- **Preconditions:** The run checked out the exact branch-head commit. The repository contains `package.json` and committed `bun.lock`; no `package-lock.json` is used.
- **Synthetic test data:** Existing Vitest fixtures; no patient data used.
- **Expected result:** Frozen Bun dependency installation, lint, automated tests, production build and TypeScript check complete successfully.
- **Actual result:** All workflow steps completed successfully. The `bun install --frozen-lockfile` step passed; lint passed; Vitest passed; `bun run build` passed, including the production build and type check.
- **Overall status:** PASS for CI-001, CI-002, CI-003 and CI-004 only.
- **Evidence:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50845348665
- **Defect/issue link:** No defect raised by this run.
- **Retest of:** Package-manager/lockfile inconsistency identified in the initial Phase A audit. The CI workflow now uses Bun and the committed lockfile in frozen mode.
- **Reviewer:** Automated GitHub Actions; run reviewed through job and step summaries.
- **Notes:** Three earlier push-triggered runs on intermediate commits in this branch were cancelled by the workflow concurrency rule when newer commits arrived; they are superseded, not test failures. This run is the final branch-head run. CI-005 remains BLOCKED pending a user-authorized browser check: the Vercel preview deployment is READY, but the available web access could not retrieve its home route or `/api/health`. No manual UI, system integration, UAT, live-provider, database persistence or security test is passed by this CI run.


### RUN-20261221-003 — Vercel frozen-lockfile deployment verification

- **Date/time (timezone):** 2026-12-21 21:57 IST (Vercel deployment created at 2026-12-21 16:26:47 UTC).
- **Environment:** Vercel Preview, project `ai-medical-and-research-assistant`, Node.js 24 runtime.
- **Environment URL or workflow run:** https://ai-medical-and-research-assistant-cltzre4q9-adhishmodi2006-4880.vercel.app
- **Branch:** `test/phase-a-bun-ci`.
- **Commit SHA:** `feb1a14073b113374d0efad3e39bbdcb5270e202`.
- **Test IDs executed:** CI-001 dependency-install/build pipeline evidence; CI-005 runtime smoke test remains BLOCKED and was not executed.
- **Preconditions:** Vercel project install command was updated to `bun install --frozen-lockfile`; the deployment was explicitly created from the branch-head GitHub commit.
- **Synthetic test data:** No user/patient data used during build.
- **Expected result:** Vercel installs dependencies from the committed Bun lockfile and completes the configured production build.
- **Actual result:** Vercel build logs explicitly show detection of `bun.lock`, execution of `bun install --frozen-lockfile`, Bun 1.4.4 installing 399 packages, and `bun run build` executing `vite build && tsc --noEmit`. The deployment reached READY. The build log reports Nitro using `nodejs24.x`.
- **Overall status:** PASS for Vercel frozen-lockfile installation and build pipeline only; BLOCKED for CI-005 route/health smoke test.
- **Evidence:** Vercel deployment `dpl_G4hvprDn6L3EiYRrHc8dXVFL7TG1`; deployment inspector: https://vercel.com/adhishmodi2006-4880/ai-medical-and-research-assistant/G4hvprDn6L3EiYRrHc8dXVFL7TG1
- **Defect/issue link:** No build defect observed.
- **Retest of:** Vercel install-command mismatch found in the initial Phase A audit.
- **Reviewer:** Vercel deployment/build log review.
- **Notes:** The web access available to this testing session could not retrieve the preview home route or `/api/health`; no HTTP status or response body was observed. CI-005 remains BLOCKED pending the user's authorized browser check. This is build evidence, not runtime health evidence.


### RUN-20261221-004 — Environment-variable documentation consistency review

- **Date/time:** 2026-12-21 (IST).
- **Environment:** GitHub source review; branch test/phase-a-bun-ci.
- **Commit reviewed:** 3d7299fc8bc5a5ec309a2ca84f45f010e5d7e44c.
- **Test ID:** CI-006.
- **Objective:** Compare server-side environment variable reads against .env.example, BACKEND.md and README setup guidance.
- **Preconditions:** Source files available at the same repository baseline; no secret values read or exposed.
- **Steps:** Reviewed environment reads in AI provider configuration, health readiness, authentication, embedding, Supabase and RAG retrieval modules; compared variable names and behavior to the example and documentation.
- **Expected result:** Every referenced variable is listed and documented with purpose, required/optional conditions and safe handling.
- **Actual result:** Found AUTH_TOKEN_SECRET referenced by authentication code but missing from .env.example and backend documentation. Added it to .env.example; documented minimum length and in-memory fallback behavior; added a complete environment variable matrix; documented health readiness requiring Gemini, Supabase and compatible embedding configuration; aligned backend verification commands with Bun.
- **Status:** PASS — static documentation/source consistency review complete. CI for the resulting commit is tracked separately and is not implied by this review.
- **Evidence:** Commit 3d7299fc8bc5a5ec309a2ca84f45f010e5d7e44c; files .env.example, BACKEND.md and README.md.
- **Defect reference:** No runtime defect raised. Production deployments should configure a stable AUTH_TOKEN_SECRET; fallback behavior is documented.

### RUN-20261221-005 — Post-documentation CI baseline

- **Date/time (timezone):** 2026-12-21 22:02 IST (GitHub run created 16:31:57 UTC).
- **Environment:** GitHub Actions, Ubuntu 26.04 runner, Node.js 24.24.0, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50846968480
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** f71ec69345e569a06569538889f0d6cde9a3ed22.
- **Test IDs:** CI-001, CI-002, CI-003, CI-004.
- **Preconditions:** Frozen Bun lockfile install from committed bun.lock; synthetic unit fixtures; no live provider credentials required.
- **Expected result:** Install, lint, automated tests, production build and TypeScript check all succeed.
- **Actual result:** bun install --frozen-lockfile passed (399 packages installed); lint passed with 8 warnings and 0 errors; Vitest passed 9 test files and 36 tests; production Vite build and tsc --noEmit passed.
- **Overall status:** PASS for CI-001 through CI-004.
- **Evidence:** GitHub Actions run above; job ID 156933645022.
- **Defect reference:** No failing test. Observation for investigation: Vitest printed "Tests closed successfully but something prevents 2 Vite servers from exiting" after the 36 tests passed. The workflow still completed successfully. Track this as a test-process cleanup warning until its source is identified.
- **Retest of:** CI quality gates after environment documentation and Phase B test inventory changes.
- **Notes:** This is a baseline run, not evidence that the newly planned UNIT-* or API-* cases have executed. Vercel preview for this commit reached READY, but HTTP route smoke testing remains blocked.


### RUN-20261221-006 — Embedding response validation and regression

- **Date/time (timezone):** 2026-12-21 22:05 IST (GitHub run created at 16:33:49 UTC).
- **Environment:** GitHub Actions, Ubuntu 26.04, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50847341339
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 41d1831f5ae5caa6842a17f32e0a7f0afe90dba1.
- **Test IDs:** UNIT-005; CI-001 through CI-004 regression gates.
- **Preconditions:** Mocked Gemini embedding HTTP response; synthetic input only; no live API key used.
- **Expected result:** A successful embedding response must contain exactly 768 finite numeric values, matching the Supabase pgvector schema; missing, empty, wrong-length and non-finite vectors must fail safely. Full CI remains green.
- **Actual result:** Added tests for a valid 768-dimensional vector, a wrong-length vector and a vector containing a non-numeric/null value. Updated embedText to reject non-array/empty vectors and any vector whose length differs from configured dimensions or contains non-finite values. GitHub Actions passed frozen install, lint, all 38 Vitest tests across 9 files, production build and TypeScript check.
- **Status:** PASS — UNIT-005; PASS — CI-001 through CI-004.
- **Evidence:** Workflow run above; job ID 156934968979.
- **Defect reference:** No defect record opened; the response-shape validation gap was found during source review and closed with regression tests.
- **Retest of:** RAG embedding response validation; full automated regression gates.
- **Notes:** Lint still reports 8 warnings and 0 errors. Vitest still prints the two-Vite-server process cleanup warning after the 38 tests pass. This cleanup warning remains open for investigation and is not being hidden by the passing exit status. Vercel preview deployment for this commit reached READY; route smoke testing remains blocked.


### RUN-20261221-007 — AI provider configuration unit tests

- **Date/time (timezone):** 2026-12-21 22:07 IST (GitHub run created at 16:35:55 UTC).
- **Environment:** GitHub Actions, Ubuntu 26.04, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50847760282
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 395e4189824f2d25ac0cfa0dda1dfdb11960be93.
- **Test IDs:** UNIT-001; CI-001 through CI-004 regression gates.
- **Preconditions:** Isolated synthetic environment variables; provider generation methods were not invoked; no live provider credentials or network calls.
- **Expected result:** Provider availability, ordering and labels reflect configured credentials and model overrides; blank credentials are ignored.
- **Actual result:** Added providers.server.test.ts with cases for no configured providers, all provider keys configured together, deterministic provider ordering, model overrides, default Gemini model labels and blank/whitespace credentials. All 41 tests across 10 Vitest files passed. Frozen install, lint, production build and TypeScript check passed.
- **Status:** PASS — UNIT-001; PASS — CI-001 through CI-004.
- **Evidence:** Workflow run above; job ID 156936419331.
- **Defect reference:** No defect raised.
- **Retest of:** Full automated suite after adding provider configuration tests.
- **Notes:** The test validates provider selection/configuration only; it does not test live AI provider HTTP behavior, retry behavior or provider outage integration. Lint has 8 warnings and 0 errors. Vitest still prints the two-Vite-server cleanup warning after successful completion.


### RUN-20261221-008 — Session expiry and signing-secret unit tests

- **Date/time (timezone):** 2026-12-21 22:09 IST (GitHub run created at 16:37:35 UTC).
- **Environment:** GitHub Actions, Ubuntu 26.04, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50848088878
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 48e64bee72099c79944343deb8561bd198581aae.
- **Test IDs:** UNIT-002; CI-001 through CI-004 regression gates.
- **Preconditions:** Synthetic user identifiers; test-only signing secrets; no real account credentials.
- **Expected result:** Correctly signed but expired tokens are rejected; token verification succeeds only with the signing secret used to create the token.
- **Actual result:** Added tests that create an expired token with a valid HMAC signature and verify rejection; added a stable-secret test that accepts a token under its configured secret and rejects it after the secret is changed. All 43 tests across 10 files passed; install, lint, production build and TypeScript check passed.
- **Status:** PASS — UNIT-002; PASS — CI-001 through CI-004.
- **Evidence:** Workflow run above; job ID 156937582594.
- **Defect reference:** No defect raised.
- **Retest of:** Session token expiry/signature behavior and full automated suite.
- **Notes:** This verifies token helper behavior, not browser cookie handling or deployed cross-instance persistence. Lint has 8 warnings and 0 errors. The two-Vite-server Vitest cleanup warning persists after successful test completion.


### RUN-20261221-009 — Conversation storage list isolation

- **Date/time (timezone):** 2026-12-21 22:11 IST (GitHub run created at 16:39:26 UTC).
- **Environment:** GitHub Actions, Ubuntu 26.04, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50848438157
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** e7a4135f6ed847ad8e16215a7e46d1097fa8d63e.
- **Test IDs:** UNIT-003; CI-001 through CI-004 regression gates.
- **Preconditions:** In-memory test store explicitly selected by removing Supabase test configuration; two synthetic users; synthetic conversation content.
- **Expected result:** Each user's conversation listing contains only their own records; independent records remain unchanged when another user's record is renamed or deleted.
- **Actual result:** Added test creating two synthetic users and separate conversations, asserting each user list contains only its own conversation, renaming/deleting user A's conversation, and verifying user B's conversation remains intact. All 44 tests across 10 files passed; frozen install, lint, production build and TypeScript check passed.
- **Status:** PASS — UNIT-003 (store-level list isolation); PASS — CI-001 through CI-004.
- **Evidence:** Workflow run above; job ID 156938841040.
- **Defect reference:** No defect raised.
- **Retest of:** User-scoped conversation listing and store persistence regression.
- **Notes:** API-level cross-user GET/PATCH/DELETE authorization remains NOT RUN under API-007. Lint has 8 warnings and 0 errors. Vitest still emits the two-Vite-server cleanup warning after successful completion.


### RUN-20261221-010 — Initial health API contract test attempt (failed)

- **Date/time (timezone):** 2026-12-21 22:13 IST.
- **Environment:** GitHub Actions, Ubuntu 26.04, Node.js 24, Bun.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50848803636
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 7ca818801356cd5ffb8d06764129ee877e452464.
- **Test ID:** API-011.
- **Preconditions:** Synthetic health environment variables; route handler invoked directly through the route object.
- **Expected result:** Health endpoint tests execute and full CI build/type-check passes.
- **Actual result:** The two health endpoint assertions executed and passed. The overall workflow failed at production build/type-check because the test file was placed at a route-discovered filename and TanStack's constrained server-handler type did not expose GET on the union type. The route generator also warned that the test file was not a route.
- **Status:** FAIL — test harness/build integration failure, not a failed health assertion.
- **Evidence:** Workflow run above; job ID 156940082579.
- **Defect reference:** Test harness correction completed in commit b287940821534b953c11f816334aea4ef807f3f6.
- **Retest of:** API-011 in RUN-20261221-011.
- **Notes:** Failure retained for traceability; the test was moved to a hyphen-prefixed ignored route filename and the handler was accessed through a narrow explicit type cast.

### RUN-20261221-011 — Health endpoint API contract retest (passed)

- **Date/time (timezone):** 2026-12-21 22:14 IST (GitHub run created at 16:42:14 UTC).
- **Environment:** GitHub Actions, Ubuntu 26.04, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50849024176
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** b287940821534b953c11f816334aea4ef807f3f6.
- **Test IDs:** API-011; CI-001 through CI-004 regression gates.
- **Preconditions:** Synthetic environment variables only; route test file uses ignored route prefix; no live secrets or database.
- **Expected result:** Complete configuration returns 200; missing required configuration returns 503; no-store header present; secret values and Supabase URL are absent from the payload; full CI passes.
- **Actual result:** Both API health route tests passed. Complete synthetic configuration returned 200 and ready=true; missing Supabase returned 503 and ready=false; no-store header and secret/URL redaction assertions passed. Full suite passed 11 files and 46 tests; frozen install, lint, production build and TypeScript check passed.
- **Status:** PASS — API-011; PASS — CI-001 through CI-004.
- **Evidence:** Workflow run above; job ID 156940811662.
- **Defect reference:** Initial test harness issue from RUN-20261221-010 is closed by retest.
- **Retest of:** RUN-20261221-010.
- **Notes:** Lint has 8 warnings and 0 errors. Vitest continues to print the two-Vite-server cleanup warning after successful test completion. This test covers complete and missing-Supabase health responses; invalid URL and embedding-dimension cases remain unit-tested in health-status.test.ts.


### RUN-20261221-012 — Initial document extraction test CI attempt (failed lint)

- **Date/time (timezone):** 2026-12-21 22:16 IST.
- **Environment:** GitHub Actions, Ubuntu 26.04, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50849619823
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 15f4e9e5e610bc717dfa8deac0beb93e68ea5107.
- **Test ID:** UNIT-004.
- **Expected result:** New synthetic document extraction tests and all CI quality gates pass.
- **Actual result:** Frozen dependency installation passed. ESLint failed on four Prettier formatting errors in the new document test file; test and build steps were skipped.
- **Status:** FAIL — test-file formatting only; no application runtime failure was observed.
- **Evidence:** Workflow run above; job ID 156942975294.
- **Defect reference:** Formatting correction committed as fa1fd651f3b577ebe2318e11590cd5b3a9208657 and retested in RUN-20261221-013.
- **Notes:** Failure retained for traceability.

### RUN-20261221-013 — Document extraction and upload boundary retest (passed)

- **Date/time (timezone):** 2026-12-21 22:17 IST (GitHub run created at 16:46:05 UTC).
- **Environment:** GitHub Actions, Ubuntu 26.04, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50849805085
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** fa1fd651f3b577ebe2318e11590cd5b3a9208657.
- **Test IDs:** UNIT-004; CI-001 through CI-004 regression gates.
- **Preconditions:** Synthetic PDF/TXT/Markdown fixtures; no real documents or patient data; in-memory processing only.
- **Expected result:** Valid supported files extract readable text, metadata, hashes and chunks; malformed/short/unsupported/oversized inputs fail safely; exact configured size boundary is accepted.
- **Actual result:** Added tests for a generated one-page text PDF, TXT normalization including NUL removal and repeated-newline collapse, short unreadable text rejection, exact 10 MB acceptance, 10 MB + 1 byte rejection, infinite size rejection, and existing Markdown extraction/ranking and spoofed-PDF/unsupported/empty/oversize cases. All 49 tests across 11 files passed. Frozen install, lint, production build and TypeScript check passed.
- **Status:** PASS — UNIT-004; PASS — CI-001 through CI-004.
- **Evidence:** Workflow run above; job ID 156943509271.
- **Defect reference:** Initial Prettier failure from RUN-20261221-012 closed by retest.
- **Retest of:** RUN-20261221-012.
- **Notes:** MIME spoofing and multipart request contract remain API-008. Lint has 8 warnings and 0 errors. Vitest still prints the two-Vite-server cleanup warning after successful completion.


### RUN-20261221-014 — Initial chat stream validation test CI attempt (failed lint)

- **Date/time (timezone):** 2026-12-21 22:18 IST.
- **Environment:** GitHub Actions, Ubuntu 26.04, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50850116824
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 56ad2fbbac8c9e24a9aa2e36ff834d0852ec1424.
- **Test ID:** API-001.
- **Expected result:** New chat stream request validation tests and all CI gates pass.
- **Actual result:** Dependency installation passed. ESLint failed on one Prettier formatting error in the new chat stream test; tests and build were skipped.
- **Status:** FAIL — test-file formatting only; no application runtime failure was observed.
- **Evidence:** Workflow run above; job ID 156944727648.
- **Defect reference:** Formatting corrected in commit 5cb8c3811d87bf57f7b6cd92cd0aa7d0600495bc and retested in RUN-20261221-015.
- **Notes:** Failure retained for traceability.

### RUN-20261221-015 — Chat stream request validation retest (passed)

- **Date/time (timezone):** 2026-12-21 22:19 IST (GitHub run created at 16:48:33 UTC).
- **Environment:** GitHub Actions, Ubuntu 26.04, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50850274232
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 5cb8c3811d87bf57f7b6cd92cd0aa7d0600495bc.
- **Test IDs:** API-001; CI-001 through CI-004 regression gates.
- **Preconditions:** Direct POST handler invocation; synthetic JSON request bodies; no AI provider invocation or external credentials.
- **Expected result:** Malformed JSON, missing/empty/short question and over-limit question return HTTP 400 with the documented error; full CI passes.
- **Actual result:** Added route contract tests for malformed JSON, missing/empty/short question and a question one character above MAX_QUESTION_LENGTH. All invalid requests returned 400 with expected error payloads. Full suite passed 12 files and 52 tests; frozen install, lint, production build and TypeScript check passed.
- **Status:** PASS — API-001; PASS — CI-001 through CI-004.
- **Evidence:** Workflow run above; job ID 156945147154.
- **Defect reference:** Initial Prettier failure from RUN-20261221-014 closed by retest.
- **Retest of:** RUN-20261221-014.
- **Notes:** Valid request SSE streaming and cancellation are not covered here; tracked separately under API-002. Lint has 8 warnings and 0 errors. Vitest still prints the two-Vite-server cleanup warning after successful completion.


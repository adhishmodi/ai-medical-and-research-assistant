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



### RUN-20261222-016 — Initial chat SSE test attempt (failed lint)

- **Date/time (timezone):** 2026-12-22 10:54 IST (GitHub run created at 05:24:12 UTC).
- **Environment:** GitHub Actions, Ubuntu, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50980610284
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 0eab960c75dd8a81d0d9de86bc59f1ff7872a8ce.
- **Test ID:** API-002.
- **Expected result:** SSE contract tests pass lint, Vitest, production build and TypeScript checks.
- **Actual result:** Frozen dependency installation passed. ESLint stopped on seven Prettier formatting errors in the new SSE test file; Vitest and build were skipped.
- **Status:** FAIL — test-file formatting only.
- **Evidence:** Workflow run above; job ID 157387543651.
- **Defect reference:** Formatting corrected in commit c6a211922b4d753b12e495b0a5ea073692d4b9c1.
- **Notes:** Failure retained for traceability.

### RUN-20261222-017 — Chat SSE cancellation assertion attempt (failed test)

- **Date/time (timezone):** 2026-12-22 10:54 IST (GitHub run created at 05:24:58 UTC).
- **Environment:** GitHub Actions, Ubuntu, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50980724427
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** c6a211922b4d753b12e495b0a5ea073692d4b9c1.
- **Test ID:** API-002.
- **Expected result:** Valid SSE framing, pipeline error framing and request cancellation propagation pass.
- **Actual result:** 54 tests passed and one failed. The cancellation test incorrectly asserted object identity between the original AbortSignal and Request.signal; Request exposes a dependent signal with the same abort state, not the same object.
- **Status:** FAIL — incorrect test assertion; no application behavior failure was established.
- **Evidence:** Workflow run above; job ID 157387921417.
- **Defect reference:** Assertion changed to verify AbortSignal type and aborted state in commit 19ff6d66fba3b2c0135f651c365556cd6b165643.
- **Notes:** Failure retained; the same assertion was observed again during the subsequent API-003 test run.

### RUN-20261222-018 — Evidence search and SSE regression attempt (failed test)

- **Date/time (timezone):** 2026-12-22 10:55 IST (GitHub run created at 05:25:36 UTC).
- **Environment:** GitHub Actions, Ubuntu, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50980824489
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** feac6521dc6ad9ff374b150ef1e359a0a6682be3.
- **Test IDs:** API-002 and API-003.
- **Expected result:** SSE and evidence-search contract tests pass with full regression checks.
- **Actual result:** Evidence-search tests passed. Overall suite had 57 passing tests and one failing cancellation assertion (the same signal identity mistake recorded in RUN-20261222-017).
- **Status:** FAIL — repeated test assertion defect; API-003 assertions passed.
- **Evidence:** Workflow run above; job ID 157388235941.
- **Defect reference:** Corrected in commit 19ff6d66fba3b2c0135f651c365556cd6b165643.
- **Notes:** Failure retained; not treated as an application outage or provider defect.

### RUN-20261222-019 — Chat SSE test TypeScript correction (failed build)

- **Date/time (timezone):** 2026-12-22 10:56 IST (GitHub run created at 05:26:21 UTC).
- **Environment:** GitHub Actions, Ubuntu, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50980937607
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 19ff6d66fba3b2c0135f651c365556cd6b165643.
- **Test IDs:** API-002, API-003; CI-004.
- **Expected result:** All tests, lint, production build and TypeScript checks pass.
- **Actual result:** Vitest passed 58 tests across 14 files. Production build completed, but TypeScript rejected an explicitly present `signal: AbortSignal | undefined` under exact optional property typing.
- **Status:** FAIL — test helper typing/build integration only; all 58 test assertions passed.
- **Evidence:** Workflow run above; job ID 157388622158.
- **Defect reference:** RequestInit now conditionally spreads the signal only when defined in commit 71753c75adf29d4754a2f8edc30a7fb35b9370d4.
- **Notes:** Failure retained for traceability.

### RUN-20261222-020 — Chat SSE and evidence-search API retest (passed)

- **Date/time (timezone):** 2026-12-22 10:57 IST (GitHub run created at 05:27:16 UTC).
- **Environment:** GitHub Actions, Ubuntu, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50981071496
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 71753c75adf29d4754a2f8edc30a7fb35b9370d4.
- **Test IDs:** API-002, API-003; CI-001 through CI-004.
- **Preconditions:** Mocked assistant pipeline, PubMed, trusted-source and RAG boundaries; synthetic query/evidence fixtures; no live AI provider or external user data.
- **Expected result:** SSE success/error/cancellation contract and evidence search validation/partial-failure contract pass; frozen install, lint, tests, build and type-check all pass.
- **Actual result:** SSE stage/delta/complete frames, headers, error event and request abort propagation passed. Evidence search malformed JSON and query bounds, whitespace normalization, source limit clamping and partial PubMed failure with trusted-source success passed. All 58 tests across 14 files passed; frozen install, lint, production build and TypeScript check passed.
- **Status:** PASS — API-002 and API-003; PASS — CI-001 through CI-004.
- **Evidence:** Workflow run above; job ID 157389053826.
- **Retest of:** RUN-20261222-016 through RUN-20261222-019.
- **Notes:** Lint has 8 existing warnings and 0 errors. Vitest reports that two Vite servers remain during cleanup after successful test completion; the workflow nevertheless exits successfully.

### RUN-20261222-021 — Registration and login API contract execution (passed)

- **Date/time (timezone):** 2026-12-22 10:58 IST (GitHub run created at 05:28:38 UTC).
- **Environment:** GitHub Actions, Ubuntu, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50981278666
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** cb69d1f0236225431ddfab0fd4e6f599885ffa1e.
- **Test IDs:** API-004, API-005; CI-001 through CI-004.
- **Preconditions:** Synthetic in-memory users only; stable test signing secret; Supabase environment variables removed for the test; no real credentials or live authentication service.
- **Expected result:** Registration enforces user role and public DTO redaction; login returns correct 401/403/success contracts and valid sessions; full CI passes.
- **Actual result:** Malformed/invalid registration returned 400; self-registration ignored an attempted admin role and returned a public user without passwordHash; duplicate registration returned 409. Invalid login returned generic 401, inactive account returned 403, and successful login returned a verifiable session and public user only. All 63 tests across 15 files passed; frozen install, lint, production build and TypeScript check passed.
- **Status:** PASS — API-004 and API-005; PASS — CI-001 through CI-004.
- **Evidence:** Workflow run above; job ID 157389728197.
- **Notes:** Lint has 8 existing warnings and 0 errors. Vitest retains the non-failing two-Vite-server cleanup warning.


### RUN-20261222-022 — Initial conversation and document upload API test attempt (failed lint)

- **Date/time (timezone):** 2026-12-22 11:01 IST (GitHub run created at 05:31:50 UTC).
- **Environment:** GitHub Actions, Ubuntu, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50981771720
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 5e7009a9225023772462f0fb539c613acbbabc09.
- **Test IDs:** UNIT-004, API-006, API-007, API-008.
- **Expected result:** MIME mismatch validation, conversation ownership and document upload route tests pass all CI gates.
- **Actual result:** Dependency installation passed. ESLint stopped on Prettier formatting errors in the new conversation and document upload test files; tests and build were skipped.
- **Status:** FAIL — test formatting only.
- **Evidence:** Workflow run above; job ID 157391315337.
- **Defect reference:** Formatting corrected in commit 3db6018631fa1569bdc078b7e0909cbb22086cc6.
- **Notes:** Failure retained for traceability.

### RUN-20261222-023 — Conversation ownership and document upload retest (passed)

- **Date/time (timezone):** 2026-12-22 11:03 IST (GitHub run created at 05:33:22 UTC).
- **Environment:** GitHub Actions, Ubuntu, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50982005737
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 3db6018631fa1569bdc078b7e0909cbb22086cc6.
- **Test IDs:** UNIT-004 extension; API-006, API-007, API-008; CI-001 through CI-004.
- **Preconditions:** Synthetic in-memory users and files; no live Supabase, provider, or patient data.
- **Expected result:** MIME mismatch is rejected; protected conversation and document routes enforce authentication and ownership; valid upload succeeds; full CI passes.
- **Actual result:** Added MIME-to-extension validation while allowing generic application/octet-stream uploads to proceed to content validation. Tested conflicting text/PDF MIME values. Conversation owner CRUD succeeded; cross-user list/read/rename/delete isolation returned expected empty/403 results. Upload tests verified unauthenticated 401, missing file 400, unsupported extension 400, MIME mismatch 400, spoofed PDF 422, valid TXT 201 and owner-scoped listing. All 69 tests across 17 files passed; frozen install, lint, production build and TypeScript check passed.
- **Status:** PASS — UNIT-004 MIME extension; PASS — API-006, API-007 and API-008; PASS — CI-001 through CI-004.
- **Evidence:** Workflow run above; job ID 157392075056.
- **Defect reference:** Initial lint failure from RUN-20261222-022 closed by retest.
- **Notes:** Lint has 8 existing warnings and 0 errors. Vitest reports a non-failing two-Vite-server cleanup warning.

### RUN-20261222-024 — Admin authorization and RAG evaluation API execution (passed)

- **Date/time (timezone):** 2026-12-22 11:04 IST (GitHub run created at 05:34:26 UTC).
- **Environment:** GitHub Actions, Ubuntu, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50982170068
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 9a807a8f8d5f6de8d4844857af690f8304f34108.
- **Test IDs:** API-010, API-012; CI-001 through CI-004.
- **Preconditions:** Synthetic in-memory standard/admin users; deterministic RAG fixtures; no live provider, Supabase, or patient data.
- **Expected result:** Admin-only routes deny anonymous and standard users; invalid role and last-admin changes are rejected; deterministic RAG evaluation succeeds for admin; full CI passes.
- **Actual result:** RAG evaluation returned 401 anonymously, 403 for a standard user and 200 for an admin with the expected deterministic fixture summary. Admin user changes rejected invalid roles with 400 and prevented demoting/deactivating the last active administrator with 409; changing a target role succeeded when another active administrator remained. All 72 tests across 18 files passed; frozen install, lint, production build and TypeScript check passed.
- **Status:** PASS — API-010 and API-012; PASS — CI-001 through CI-004.
- **Evidence:** Workflow run above; job ID 157392607424.
- **Notes:** Lint has 8 existing warnings and 0 errors. Vitest reports a non-failing two-Vite-server cleanup warning.

### RUN-20261222-025 — Initial document analysis API test attempt (failed lint)

- **Date/time (timezone):** 2026-12-22 11:05 IST (GitHub run created at 05:35:40 UTC).
- **Environment:** GitHub Actions, Ubuntu, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50982363197
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** 5d1ef4a7a2df58f75e24f2e8d26cfac0c168f211.
- **Test ID:** API-009.
- **Expected result:** Document ask/summarize contract tests pass all CI gates.
- **Actual result:** Dependency installation passed. ESLint stopped on two Prettier formatting errors in the new document analysis test file; Vitest and build were skipped.
- **Status:** FAIL — test formatting only.
- **Evidence:** Workflow run above; job ID 157393229859.
- **Defect reference:** Formatting corrected in commit f700249e25ae34ed4f821b92170ab2f4d57461db.
- **Notes:** Failure retained for traceability.

### RUN-20261222-026 — Document analysis API contract retest (passed)

- **Date/time (timezone):** 2026-12-22 11:06 IST (GitHub run created at 05:36:15 UTC).
- **Environment:** GitHub Actions, Ubuntu, Node.js 24, Bun 1.5.0.
- **Workflow URL:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50982453146
- **Branch:** test/phase-a-bun-ci.
- **Commit SHA:** f700249e25ae34ed4f821b92170ab2f4d57461db.
- **Test ID:** API-009; CI-001 through CI-004.
- **Preconditions:** Synthetic in-memory documents and users; all provider API keys removed; no external AI provider or patient data.
- **Expected result:** Owner-only document question and summary contracts, safe empty/provider-unavailable errors and full CI pass.
- **Actual result:** Invalid question returned 400; non-owner access returned 403; owner question returned extractive fallback with document chunk citations; empty document chunks returned 422; unavailable AI summarization returned 503. All 74 tests across 19 files passed; frozen install, lint, production build and TypeScript check passed.
- **Status:** PASS — API-009; PASS — CI-001 through CI-004.
- **Evidence:** Workflow run above; job ID 157393529994.
- **Notes:** Lint has 8 existing warnings and 0 errors. Vitest reports a non-failing two-Vite-server cleanup warning.


### RUN-20261226-027 — BrowserStack P0 production accessibility scan

- **Date/time (timezone):** 2026-12-26 (IST).
- **Environment:** BrowserStack Website Scanner against the Vercel production alias.
- **Production URL:** https://ai-medical-and-research-assistant.vercel.app
- **Vercel deployment:** `dpl_2zyejd5Z5wT3bUzoXgxYQmHwvszG` — READY, production, `main`.
- **Commit SHA tested:** `b280952cd9907a7bd817d401ccf0845bdf9f1080`.
- **Test IDs:** Automated accessibility portion of UI-014; this is supplemental evidence and does not close the full UI test cases.
- **Preconditions:** Public production pages were reachable by BrowserStack Website Scanner; synthetic/no-user data only.
- **Scanner configuration:** WCAG 2.2 AA; best-practice checks on; needs-review reporting on; 5-second scan delay. Advanced and experimental rules were not run because they were unavailable at the account's plan level.
- **Routes scanned:** `/`, `/assistant`, `/evidence`, `/documents`, `/history`.
- **Actual result:** Five scans completed. Scores: home 100/100 (9 best-practice findings); assistant 100/100 (8 best-practice findings); evidence 97/100 (7 findings: one WCAG 2.2 AA SC 1.3.5 `autocomplete-valid` violation and six best-practice findings); documents 100/100 (6 best-practice findings); history 100/100 (5 best-practice findings). Across the five scans, 35 findings were reported: one WCAG failure and 34 best-practice findings. No critical or serious checks failed.
- **Overall status:** FAIL for the automated accessibility acceptance check because of the SC 1.3.5 finding on `/evidence`. The other four pages had no detected WCAG failures at the scanner's available rule level.
- **Evidence:** Home — https://accessibility.browserstack.com/site-scanner/projects/AI%20Medical%20Assistant%20-%20P0%20production%20accessibility/builds?thBuildId=ynaov4cyknx1waf7bpwoyhqsmjcw1ezwssiupnfk&recurring=false&tunnel_vision=false (scan 4477649, run 2609747); Assistant — https://accessibility.browserstack.com/site-scanner/projects/AI%20Medical%20Assistant%20-%20P0%20assistant%20accessibility/builds?thBuildId=nd4inggo1ijsdjscvc5gztgq6zbr8gb7z7vwurjc&recurring=false&tunnel_vision=false (4477650 / 2609748); Evidence — https://accessibility.browserstack.com/site-scanner/projects/AI%20Medical%20Assistant%20-%20P0%20evidence%20accessibility/builds?thBuildId=bbmv3elnsgewtgiv6ino9g6yb1noiiwpo3omtgjq&recurring=false&tunnel_vision=false (4477651 / 2609749); Documents — https://accessibility.browserstack.com/site-scanner/projects/AI%20Medical%20Assistant%20-%20P0%20documents%20accessibility/builds?thBuildId=ta5eqlnvty18ycd1ap3a8qwvxv0ssxjixz4cnflv&recurring=false&tunnel_vision=false (4477653 / 2609750); History — https://accessibility.browserstack.com/site-scanner/projects/AI%20Medical%20Assistant%20-%20P0%20history%20accessibility/builds?thBuildId=881zrs47fcoqv5j9gruaft9fauv34t930zuiedvu&recurring=false&tunnel_vision=false (4477654 / 2609751).
- **Finding to fix:** The Evidence Explorer filter input with placeholder `trial, review, cohort` needs an appropriate valid `autocomplete` token; use `autocomplete="off"` only if no standard autofill purpose applies. BrowserStack reports WCAG SC 1.3.5, with two duplicate occurrences.
- **Other observations:** The `region` and `landmark-one-main` findings are explicitly labelled Best Practice by BrowserStack, not WCAG failures. Review semantic landmark coverage and add/verify a primary `main` landmark across routes.
- **Manual/functional coverage:** Not performed by this scan. No form submission, chat generation, evidence-source retrieval, citation navigation, API health response, login-gated document upload, keyboard-only journey, screen-reader run or mobile viewport interaction was executed. The Documents route scan saw the sign-in gate, not the authenticated upload/analysis flow.
- **BrowserStack Live session:** Chrome 159.0 on Windows 11 session entry link generated for manual UAT: https://live.browserstack.com/dashboard#os=Windows&os_version=11&browser=chrome&browser_version=159.0&url=https%3A%2F%2Fai-medical-and-research-assistant.vercel.app&scale_to_fit=true&resolution=responsive-mode&speed=1&local=false&start=true. This is a user-operated session link, not a completed test.
- **Reviewer:** BrowserStack Website Scanner output reviewed; functional UAT remains outstanding.
- **Notes:** Do not mark P0 complete from accessibility scans alone. The one WCAG finding must be corrected and rescanned, and functional/system/UAT checks remain separate.



### RUN-20261226-028 — Copilot findings, retrieval/source-data fixes, and BrowserStack re-scan

- **Date:** 2026-12-26 (IST).
- **Input evidence:** User supplied a Copilot inspection of the live AI Medical & Research Assistant page for a diabetes-related query. It reported unrelated WHO/MedlinePlus guidance, mismatched source counters, HTML/XML artifacts, repeated extracted text, and suspiciously similar relevance scores.
- **Code investigation:** Confirmed permissive WHO ranking (one incidental query-term hit could qualify), MedlinePlus returning the first non-empty result set without sufficient relevance filtering, MedlinePlus titles being decoded but not stripped of HTML, and direct retrieval counters being displayed without explaining that RAG matches can also appear as research/guidance sources. The existing PubMed XML parser already extracts human-readable publication types; the source card was hardened to strip any residual markup/XML artifacts from displayed source metadata.
- **Fixes committed to `main`:**
  - Added topic-term filtering and a minimum overlap/coverage requirement to WHO and MedlinePlus trusted-source ranking; generic words such as “health”, “disease”, “treatment”, and “information” do not qualify a result by themselves.
  - Filtered MedlinePlus results against the original query, including fallback-query results, instead of returning any non-empty search response.
  - Decoded and stripped markup from MedlinePlus titles.
  - Sanitized displayed source titles, organizations and descriptions to remove residual HTML/XML tags.
  - Replaced misleading generic relevance wording with explicit “Keyword match” or “Vector similarity” labels, based on the actual score method. Keyword scores are a transparent lexical-overlap heuristic, not clinical relevance or semantic similarity.
  - Renamed assistant provenance counters to “Direct PubMed results”, “Direct guidance results”, and “Indexed RAG matches”. Final displayed source totals and categories remain shown in the answer's Sources section.
  - Added regression coverage for irrelevant COPD results in a diabetes query, HTML title cleanup, and keyword score behavior.
  - Added `autocomplete="off"` to the Evidence Explorer's year and study-type filter fields.
- **Regression test result:** GitHub Actions run 51977560157 — SUCCESS. ESLint passed; Vitest: 24 files / 91 tests passed; production Vite build and TypeScript `tsc --noEmit` passed.
- **Deployed revision:** `0bba5f83d60a1665596b2a4eafd9204872fd07ac`; Vercel production deployment `dpl_7hch7T8Jvw9LGJvj38iK4P3fQB3w` — READY.
- **BrowserStack accessibility re-scan:** Evidence Explorer route, WCAG 2.2 AA, scan 4478218 run 2612719. Score improved from 97/100 (run 2612718) to 100/100. The single `autocomplete-valid` WCAG SC 1.3.5 finding on the year filter is resolved. The six remaining findings are Best Practice only (five `region` and one `landmark-one-main`); no WCAG failures, critical or serious failures were detected. [BrowserStack comparison dashboard](https://accessibility.browserstack.com/site-scanner/projects/AI%20Medical%20Assistant%20-%20P0%20evidence%20filter%20regression/builds?thBuildId=6gcikz96fa5amymn1z8poo3noeiwmtp5zbkxp5v2&recurring=false&tunnel_vision=false).
- **Duplicate-text observation:** Code inspection found one Sources section and one “Showing X of Y sources” template in the answer panel. Copilot's extracted repetitions may reflect hidden/responsive or accessibility-tree text; a visual browser comparison is still required before calling this a confirmed duplicate-rendering defect.
- **Functional verification limitation:** The source-filtering changes are covered by deterministic unit tests and are deployed, but the exact live diabetes query has not yet been rerun in a fully driven browser session. No live-provider/RAG response payload was available in Copilot's report, so live source counts and relevance outcomes still need runtime confirmation.
- **Overall P0 status:** Improved but still OPEN. BrowserStack has verified the Evidence Explorer accessibility regression is fixed; full cross-browser functional acceptance, live provider/source retrieval, authenticated document workflows, keyboard/screen-reader journeys and medical-safety acceptance remain outstanding.


### RUN-20261228-029 — Evidence Intelligence Phase 1 source adapters

- **Date:** 2026-12-28 (IST).
- **Commit:** `801eb5e51ee54fe5d9c47fc07f97d886ef641239`.
- **GitHub Actions:** [Run 52335367369](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52335367369) — **SUCCESS**.
- **Environment:** GitHub-hosted Ubuntu 26.04 runner; Node.js 24.24.0; Bun 1.5.0.
- **Lint:** PASS.
- **Vitest:** PASS — 28 test files, 115 tests.
- **Production build and TypeScript check:** PASS.
- **Notes:** Vitest emitted a non-fatal shutdown diagnostic mentioning two Vite servers after all tests passed. The test step exited successfully and the complete workflow concluded successfully.
- **Scope:** Validates the evidence adapter integration, Europe PMC/PMC access helpers, source failure isolation, deduplication, existing regression suite, production build and TypeScript types. This is automated CI evidence, not live API or clinical accuracy validation.


### RUN-20261228-030 — Evidence Intelligence Phase 2 query expansion and hybrid retrieval

- **Date:** 2026-12-28 (IST).
- **Commit:** `83d5c2a3bd287230788c1f97fd2ae423d72a35d4`.
- **GitHub Actions:** [Run 52337699220](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52337699220) — **SUCCESS**.
- **Environment:** GitHub-hosted Ubuntu 26.04 runner; Node.js 24.24.0; Bun 1.5.0.
- **Lint:** PASS — zero errors; eight warnings remain.
- **Vitest:** PASS — 31 test files, 129 tests.
- **Production build and TypeScript check:** PASS.
- **Notes:** Vitest emitted a non-fatal shutdown diagnostic mentioning two Vite servers after all tests passed. The production build emitted a non-fatal module-level `use client` bundling warning. The workflow completed successfully.
- **Scope:** Validates source-specific query planning, synonym expansion, PICO/date extraction, adapter query isolation, lexical/semantic/metadata ranking, ranking metric calculations, assistant integration and existing regression coverage. Human relevance labels and live retrieval-quality evaluation remain outstanding; this run does not establish clinical accuracy.


### RUN-20261228-031 — Evidence Intelligence Phase 3 structured extraction and study comparison

- **Date:** 2026-12-28 (IST).
- **Commit:** `ffec6ef848dabeca6a27a36df3ed1ad0a8d33211`.
- **GitHub Actions:** [Run 52339524103](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52339524103) — **SUCCESS**.
- **Environment:** GitHub-hosted Ubuntu 26.04 runner; Node.js 24.24.0; Bun 1.5.0.
- **Lint:** PASS — zero errors; eight warnings remain.
- **Vitest:** PASS — 33 test files, 136 tests.
- **Production build and TypeScript check:** PASS.
- **Notes:** Vitest emitted a non-fatal shutdown diagnostic mentioning two Vite servers after all tests passed. The production build emitted a non-fatal module-level `use client` bundling warning. The workflow completed successfully.
- **Scope:** Validates provenance-preserving passage extraction, deterministic hashes/offsets, conservative study-field extraction, missing-field handling, extraction basis, study comparison, outcome-direction review flags, evidence-search API response and Evidence Explorer table integration. Durable database persistence, human extraction review and clinical evidence appraisal remain out of scope/deferred; this run does not establish clinical accuracy.


### RUN-20261228-032 — Evidence Intelligence Phase 4 evidence-first generation and claim-level citations

- **Date:** 2026-12-28 (IST).
- **Final code commit:** `33795a2f2d93ebab5294a1a6314f8d45de6928cb`.
- **GitHub Actions:** [Run 52341707287](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52341707287) — **SUCCESS**.
- **Environment:** GitHub-hosted Ubuntu 26.04 runner; Node.js 24.24.0; Bun 1.5.0.
- **Dependency installation:** PASS — frozen lockfile.
- **Lint:** PASS — zero errors; eight existing warnings.
- **Vitest:** PASS — 34 test files, 140 tests.
- **Production build and TypeScript check:** PASS.
- **Notes:** Vitest emitted a non-fatal shutdown diagnostic mentioning two Vite servers after all tests passed. Production build emitted non-fatal TanStack React Query module-level `use client` bundling warnings. Workflow completed successfully.
- **Scope:** Validates bounded passage-level evidence packet generation, deterministic lexical claim-to-passage audit, direct/partial/unsupported classification, source URL and passage attribution, assistant metadata propagation and claim audit UI integration. It does not validate semantic entailment, clinical accuracy or human-reviewed citation correctness.


### RUN-20261229-001 — Evidence Intelligence Phase 5 metric and annotation implementation

- **Date/time (timezone):** 2026-12-29 (IST).
- **Environment:** GitHub Actions, Ubuntu runner, Node.js 24 and Bun 1.5.0.
- **Branch:** `main`.
- **Final commit SHA:** `df8430cdae30ae21c4b117c5a7df1dcc97390f7f`.
- **Test IDs executed:** Phase 5 ranking and claim/citation evaluation unit tests; CI-001 through CI-004.
- **Synthetic test data:** Synthetic benchmark IDs and mocked claim/passage fixtures only; no patient data or live external API calls.
- **Expected result:** Ranking metrics must not treat unjudged top-k records as irrelevant or allow duplicate IDs to inflate counts; claim/citation metrics must compare Phase 4 audit output against explicit reviewer labels; absent judgments must return null.
- **Actual result:** Frozen Bun install, lint, all 34 Vitest files / 146 tests, production build and TypeScript check passed.
- **Overall status:** PASS for CI-001 through CI-004. Human annotation and live evaluation remain NOT RUN.
- **Evidence:** [GitHub Actions run #445](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52412202052); `src/lib/evidence/evaluation.ts`, `src/lib/evidence/evaluation.test.ts`, `testing/evidence-evaluation/`.
- **Defect/issue link:** None known at record creation.
- **Reviewer:** Automated implementation review; final CI review pending.
- **Retest of:** Initial Phase 5 CI run #444 failed on a Prettier formatting error; formatting was corrected and run #445 passed all checks.
- **Reviewer:** GitHub Actions automated quality gate.
- **Notes:** Eight existing ESLint warnings and the non-fatal Vitest two-Vite-server shutdown diagnostic remain. No benchmark scores or clinical validation claims are reported. Human annotation is a separate future activity.


### RUN-20261229-002 — Evidence Intelligence Phase 6 source reliability and operational resilience

- **Date/time (timezone):** 2026-12-29 (IST).
- **Environment:** GitHub Actions, Ubuntu runner, Node.js 24 and Bun 1.5.0.
- **Branch:** `main`.
- **Commit SHA:** `fc300e4d6bb7500e4d038079ae50a85d548f2616`.
- **Test IDs executed:** Circuit-breaker state tests, adapter orchestration outage/recovery tests and assistant diagnostic propagation tests; full CI suite CI-001 through CI-004.
- **Synthetic test data:** Mock evidence adapters and synthetic source records only; no live API calls or patient data.
- **Expected result:** Breaker opens after two consecutive failed source batches; open source is skipped during cooldown; healthy adapters remain available; successful empty response resets breaker; only safe error codes appear in diagnostics.
- **Actual result:** All 35 Vitest files / 154 tests passed. Frozen dependency installation, ESLint (0 errors, 8 existing warnings), production build and TypeScript check passed.
- **Overall status:** PASS for CI-001 through CI-004.
- **Evidence:** [GitHub Actions run #457](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/52455838641); `src/lib/evidence/circuit-breaker.server.test.ts`, `src/lib/evidence/adapters.server.test.ts`, `src/lib/assistant-core.server.test.ts`.
- **Defect/issue link:** Initial run #454 failed on formatting only; corrected and verified in run #457.
- **Notes:** Circuit state is process-local and not distributed across serverless instances. No production latency or availability score is claimed. Existing non-fatal build warnings remain.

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

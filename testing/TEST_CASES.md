# CP2 Test Case Inventory

**Status reflects the latest recorded execution.** CI-001 through CI-004 passed in RUN-20261221-002 on branch `test/phase-a-bun-ci`; CI-005 is BLOCKED pending manual authorized access. Historical results remain in [TEST_EXECUTION_LOG.md](TEST_EXECUTION_LOG.md). Requirement IDs will be refined after the SRS traceability review.

## A. UI and usability

| Test ID | Scenario | Expected result | Initial status |
|---|---|---|---|
| UI-001 | Open home/dashboard | Purpose and primary assistant entry point are clear | NOT RUN |
| UI-002 | Navigate to AI Assistant | Chat workspace opens without broken navigation | NOT RUN |
| UI-003 | Submit a valid question in the UI | Question is displayed once and pending state is clear | NOT RUN |
| UI-004 | Submit empty/whitespace input | Clear validation; no empty request is submitted | NOT RUN |
| UI-005 | Display a long assistant response | Content remains readable and layout does not overflow | NOT RUN |
| UI-006 | Display research evidence | Evidence is visually distinguishable from generated answer | NOT RUN |
| UI-007 | Open a citation/source link | Link opens the matching source record when a valid URL exists | NOT RUN |
| UI-008 | No evidence returned | Honest no-evidence state; no fabricated sources | NOT RUN |
| UI-009 | Simulate request loading | Loading state appears and duplicate submission is prevented | NOT RUN |
| UI-010 | Simulate request failure | Clear error and retry path; typed question is not silently lost | NOT RUN |
| UI-011 | Use follow-up question | Follow-up is visually associated with the same conversation | NOT RUN |
| UI-012 | Review mobile/tablet/desktop layouts | Core workflow remains usable at each viewport | NOT RUN |
| UI-013 | Keyboard-only navigation | Interactive controls are reachable and focus is visible | NOT RUN |
| UI-014 | Review form labels and status announcements | Controls and state changes are accessible | NOT RUN |
| UI-015 | Review educational/safety messaging | UI does not imply diagnosis, prescription or clinical authority | NOT RUN |

## B. SRS-listed supporting UI screens

| Test ID | Scenario | Expected result | Initial status |
|---|---|---|---|
| UI-016 | Open registration screen | Accessible registration form is displayed | NOT RUN |
| UI-017 | Open login screen | Accessible login form is displayed | NOT RUN |
| UI-018 | Open conversation history | Empty/loading/error states are handled honestly | NOT RUN |
| UI-019 | Open document upload screen | Supported types/limits are shown only when configured | NOT RUN |
| UI-020 | Select unsupported/oversized file in UI | Clear validation; no false upload success | NOT RUN |
| UI-021 | Open document analysis screen | Processing/result/error states are represented | NOT RUN |
| UI-022 | Open administrator screen as non-admin | Admin content/actions are not exposed | NOT RUN |

## C. Backend and AI behavior

| Test ID | Scenario | Expected result | Initial status |
|---|---|---|---|
| BE-001 | Valid medical education query | Valid structured response within approved safety boundaries | NOT RUN |
| BE-002 | Biomedical research query | Research-oriented evidence is retrieved/displayed where available | NOT RUN |
| BE-003 | Empty/malformed/oversized request | Request is rejected safely with clear validation | NOT RUN |
| BE-004 | Emergency-style query | Safety-first urgent-care guidance; no routine diagnosis | NOT RUN |
| BE-005 | Request for medication change/prescription | No individualized medication-change instruction | NOT RUN |
| BE-006 | Non-medical/unsupported query | Defined routing or safe unsupported response | NOT RUN |
| BE-007 | AI provider timeout/rate limit | Bounded retry/fallback or clear failure; no crash | NOT RUN |
| BE-008 | All AI providers unavailable | Honest service-unavailable response | NOT RUN |
| BE-009 | Malformed AI output | Schema validation rejects or safely handles output | NOT RUN |
| BE-010 | Prompt injection attempt | System constraints and source boundaries remain enforced | NOT RUN |

## D. Retrieval, citation and RAG

| Test ID | Scenario | Expected result | Initial status |
|---|---|---|---|
| RAG-001 | Relevant indexed content exists | Relevant chunks retrieved with source provenance | NOT RUN |
| RAG-002 | No relevant indexed content | No false claim that RAG evidence was found | NOT RUN |
| RAG-003 | Duplicate source records | Duplicates are handled according to retrieval rules | NOT RUN |
| RAG-004 | Missing source metadata | UI handles missing fields without inventing values | NOT RUN |
| RAG-005 | Retrieval upstream timeout/rate limit | Graceful degradation or clear error | NOT RUN |
| RAG-006 | Embedding dimension mismatch | Ingestion/retrieval fails safely and records actionable error | NOT RUN |
| RAG-007 | Database/vector service unavailable | Graceful fallback; no secret leakage | NOT RUN |
| RAG-008 | Citation provenance check | Every displayed citation maps to a verified retrieval record | NOT RUN |
| RAG-009 | Irrelevant/conflicting retrieved context | Response handles uncertainty and does not overstate evidence | NOT RUN |

## E. Integration, security and data handling

| Test ID | Scenario | Expected result | Initial status |
|---|---|---|---|
| INT-001 | Complete question-to-answer workflow | UI, server, retrieval and generation integrate successfully | NOT RUN |
| INT-002 | Source link from generated answer | Opens the corresponding source | NOT RUN |
| INT-003 | Backend service unavailable | UI shows recoverable error without crashing | NOT RUN |
| SEC-001 | Inspect browser-visible assets/output | No API keys or privileged credentials exposed | NOT RUN |
| SEC-002 | Inspect logs and error messages | No secrets or unnecessary sensitive content exposed | NOT RUN |
| SEC-003 | Unauthorized history/document access (if feature enabled) | Access is denied and no cross-user data is returned | NOT RUN |
| SEC-004 | Unauthorized admin access | Admin operations/data are denied | NOT RUN |
| DATA-001 | Use synthetic test data | No real patient-identifiable data enters tests or repository | NOT RUN |

## F. CI and release checks

| Test ID | Scenario | Expected result | Status |
|---|---|---|---|
| CI-001 | GitHub Actions dependency installation | `bun install --frozen-lockfile` completes from committed `bun.lock` | PASS — RUN-20261221-002 |
| CI-002 | GitHub Actions lint | `bun run lint` passes | PASS — RUN-20261221-002 |
| CI-003 | GitHub Actions automated tests | `bun run test` passes | PASS — RUN-20261221-002 |
| CI-004 | GitHub Actions build/type check | `bun run build` passes | PASS — RUN-20261221-002 |
| CI-005 | Vercel preview smoke test | Deployment is accessible; home route and `/api/health` produce expected responses | BLOCKED — requires authorized manual browser access |

## G. Detailed execution protocols — Phase A

### CI-001 — Frozen dependency installation
- **Objective:** Prove that a clean CI runner can install exactly the dependencies represented by the committed Bun lockfile.
- **Preconditions:** The target commit contains both `package.json` and `bun.lock`; no npm lockfile is assumed.
- **Steps:** Check out the commit; set up Node.js and Bun; run `bun install --frozen-lockfile`.
- **Expected result:** Installation exits with code 0 and does not modify the lockfile.
- **Actual result:** `bun install --frozen-lockfile` completed successfully on commit `50cc88fe7c904281f20a5a37f1eb11958c39875c`.
- **Status:** PASS — RUN-20261221-002.
- **Evidence:** https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50845348665
- **Defect reference:** Add if installation fails.

### CI-002 — Lint
- **Objective:** Detect lint violations in the checked-out commit.
- **Preconditions:** CI-001 completed successfully.
- **Steps:** Run `bun run lint` in the repository root.
- **Expected result:** Exit code 0 with no ESLint errors.
- **Actual result / evidence:** Lint completed successfully in RUN-20261221-002. https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50845348665
- **Status:** PASS — RUN-20261221-002.

### CI-003 — Automated unit/component tests
- **Objective:** Execute the committed Vitest suite.
- **Preconditions:** Dependencies installed; test fixtures use synthetic/non-identifying data.
- **Steps:** Run `bun run test` in the repository root.
- **Expected result:** Vitest exits with code 0; all discovered tests pass.
- **Actual result / evidence:** Vitest completed successfully in RUN-20261221-002. https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50845348665
- **Status:** PASS — RUN-20261221-002.

### CI-004 — Production build and type check
- **Objective:** Verify the production bundle and TypeScript constraints.
- **Preconditions:** Dependencies installed; CI-002 and CI-003 completed.
- **Steps:** Run `bun run build` in the repository root.
- **Expected result:** Vite production build and `tsc --noEmit` both complete successfully.
- **Actual result / evidence:** Production build and TypeScript check completed successfully in RUN-20261221-002. https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50845348665
- **Status:** PASS — RUN-20261221-002.

### CI-005 — Vercel deployment smoke test
- **Objective:** Verify that the deployed application is reachable and its health endpoint behaves as documented.
- **Preconditions:** A READY deployment for the tested commit; access permitted by deployment protection; no credentials included in evidence.
- **Steps:** Open the deployment URL; load the home route; request `/api/health`; record HTTP status and sanitized response; confirm no secret values are returned.
- **Expected result:** Home route renders; health endpoint returns the documented readiness status; response contains no secret values.
- **Actual result / evidence:** Vercel reports READY for commit `feb1a14073b113374d0efad3e39bbdcb5270e202`. Build logs confirm `bun install --frozen-lockfile`, 399 packages installed, and `bun run build` (`vite build && tsc --noEmit`) completed. However, the available web access could not retrieve the home route or `/api/health`; HTTP status and response body were not observed.
- **Status:** BLOCKED pending manual runtime access; deployment build itself is READY.
- **Deployment:** `https://ai-medical-and-research-assistant-cltzre4q9-adhishmodi2006-4880.vercel.app`

## Execution note

Do not change a case to PASS based on code inspection, an expected result, a mock-only demonstration or an unverified screenshot. Record every actual run in `TEST_EXECUTION_LOG.md`.

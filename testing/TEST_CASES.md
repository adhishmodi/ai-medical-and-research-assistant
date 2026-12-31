# CP2 Test Case Inventory

**Status reflects the latest recorded execution.** CI-001 through CI-004 passed again in RUN-20261221-005 (36 tests across 9 files); CI-005 remains BLOCKED pending manual authorized access; CI-006 passed in RUN-20261221-004. Historical results remain in [TEST_EXECUTION_LOG.md](TEST_EXECUTION_LOG.md). Requirement IDs will be refined after the SRS traceability review.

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
| CI-001 | GitHub Actions dependency installation | `bun install --frozen-lockfile` completes from committed `bun.lock` | PASS — RUN-20261221-005 (36-test baseline) |
| CI-002 | GitHub Actions lint | `bun run lint` passes | PASS — RUN-20261221-002 |
| CI-003 | GitHub Actions automated tests | `bun run test` passes | PASS — RUN-20261221-002 |
| CI-004 | GitHub Actions build/type check | `bun run build` passes | PASS — RUN-20261221-002 |
| CI-005 | Vercel preview smoke test | Deployment is accessible; home route and `/api/health` produce expected responses | BLOCKED — requires authorized manual browser access |
| CI-006 | Environment-variable documentation consistency | All environment variables read by server code are listed and documented with purpose, required/optional status and secret handling | PASS — RUN-20261221-004 |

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

## H. Phase B — Unit test gaps and API contract cases

These are planned tests based on a source/test inventory review. They are NOT RUN until executable test evidence is recorded. Existing unit tests listed elsewhere remain separate and are not duplicated here.

| Test ID | Scenario | Expected result | Status |
|---|---|---|---|
| UNIT-001 | AI provider configuration and provider selection | Configured providers are selected correctly; absent credentials do not create providers; provider failures do not leak credentials | PASS — RUN-20261221-007 |
| UNIT-002 | Session expiry and signing-secret behavior | Expired, malformed, tampered and wrong-secret tokens are rejected; stable configured secret verifies across process instances | PASS — RUN-20261221-008 |
| UNIT-003 | Conversation storage isolation | User-scoped list/read/update/delete operations cannot expose another user's records; admin exceptions are explicit | PASS — RUN-20261221-009 (store-level list isolation) |
| UNIT-004 | Document extraction edge cases | Valid synthetic PDF/TXT/Markdown extracts; empty, malformed, unsupported and boundary-size files are rejected safely | PASS — RUN-20261221-013; MIME mismatch extension PASS — RUN-20261222-023 |
| UNIT-005 | Embedding response contract | Empty, missing, malformed and wrong-dimension embedding payloads are rejected with safe errors | PASS — RUN-20261221-006 |
| API-001 | Chat stream malformed JSON and question boundaries | Invalid JSON, missing/short question and over-limit question return 400; pipeline is not invoked | PASS — RUN-20261221-015 |
| API-002 | Chat stream success and cancellation contract | Valid request returns SSE headers and correctly framed events; disconnect/cancel safely terminates work | PASS — RUN-20261222-020 |
| API-003 | Evidence search validation and partial upstream failure | Query bounds, whitespace and source selection are normalized; partial failures do not fabricate evidence | PASS — RUN-20261222-020 |
| API-004 | Registration contract | Invalid email returns 400; duplicate email returns 409; caller cannot self-assign admin; public response omits password hash | PASS — RUN-20261222-021 |
| API-005 | Login contract | Invalid credentials return 401; inactive account returns 403; successful login returns a valid session and public user only | PASS — RUN-20261222-021 |
| API-006 | Authentication and protected-route contract | Missing/malformed sessions are rejected; expiry/tamper are covered at UNIT-002; user/admin boundaries return expected 401/403 | PASS — RUN-20261222-023 |
| API-007 | Conversation CRUD and cross-user isolation | Owner can create/list/read/rename/delete; another user cannot read, rename or delete the record | PASS — RUN-20261222-023 |
| API-008 | Document upload API | Multipart contract, auth, extension/MIME/PDF-signature validation and supported uploads behave as specified; size boundaries are covered by UNIT-004 | PASS — RUN-20261222-023 |
| API-009 | Document analysis API | Only owner/admin can ask or summarize; invalid questions and empty chunks return safe errors; unavailable summarization is surfaced safely | PASS — RUN-20261222-026 |
| API-010 | Admin authorization and role changes | Non-admin is denied; invalid role is rejected; last active administrator cannot be demoted/deactivated; other admin role changes succeed | PASS — RUN-20261222-024 |
| API-011 | Health endpoint contract | Status code and response schema match readiness; no credential, URL or secret values are returned | PASS — RUN-20261221-011 |
| API-012 | Admin RAG evaluation endpoint | Admin-only access; deterministic fixture summary is returned without external patient data | PASS — RUN-20261222-024 |

### Phase B execution protocols

Each protocol is to be implemented as an automated Vitest/API test where possible. Use synthetic accounts, documents and evidence fixtures only. Do not call real AI providers or live user databases in deterministic unit tests.

| Test ID | Objective and execution outline | Expected result | Actual result / status |
|---|---|---|---|
| UNIT-001 | Isolate environment variables and mock provider boundaries. Test no keys, each provider key, multiple keys, model overrides and provider failure. | Provider list/labels match configured keys and defaults; no credential leakage. | Tested no keys, all four provider keys, deterministic ordering, model overrides/defaults and whitespace credentials; PASS — RUN-20261221-007. Network generation path remains untested. |
| UNIT-002 | Create a valid token; tamper payload/signature; test expiry; verify with a different secret and a stable configured secret. | Only unexpired tokens with a valid signature under the configured secret are accepted. | Expired but correctly signed token rejected; valid token accepted with configured secret and rejected after secret changes. PASS — RUN-20261221-008. |
| UNIT-003 | Reset store; create two synthetic users and separate conversations. Attempt list/read/update/delete as owner and non-owner; verify explicit admin behavior. | No user can access another user's records unless the route explicitly permits admin access. | Store-level test created two synthetic users, verified list isolation, and verified rename/delete independence. Route-level cross-user authorization is covered by API-007. PASS — RUN-20261221-009. |
| UNIT-004 | Use synthetic valid PDF/TXT/Markdown, empty content, malformed PDF signature, unsupported extension, MIME mismatch and size-boundary fixtures. | Valid content is extracted and hashed; invalid content is rejected safely. | Valid synthetic PDF/TXT/Markdown extraction, NUL/newline normalization, unreadable short text, spoofed PDF, unsupported extension, empty/oversized file, exact 10 MB boundary and non-finite size tested. PASS — RUN-20261221-013. MIME mismatch rejection was added and tested in RUN-20261222-023. |
| UNIT-005 | Mock valid, missing, empty, non-numeric and wrong-dimension embedding responses plus upstream non-2xx. | Only valid numeric vectors with configured dimension are accepted. | CI run 50847341339 passed the updated embedding tests, including 768-length and invalid-value rejection. PASS — RUN-20261221-006 |
| API-001 | Call chat stream handler with malformed JSON, absent/whitespace/5-character/6-character/over-limit questions; spy on pipeline. | Invalid inputs return 400 and never invoke pipeline; valid input proceeds. | Tested malformed JSON, missing/empty/short question and over-limit question; each returned 400. Valid-length pipeline invocation remains API-002. PASS — RUN-20261221-015. |
| API-002 | Mock assistant pipeline emitting progress/complete/error events; inspect status, SSE content type/cache headers and frame parsing; abort client request. | Valid SSE framing; disconnect handled without unhandled rejection. | Verified stage/delta/complete SSE frames, headers, pipeline error frame and request abort propagation. PASS — RUN-20261222-020. |
| API-003 | Mock PubMed, trusted-source and RAG dependencies. Test malformed JSON, invalid query bounds, source type, limit clamp and one upstream rejection. | Invalid query returns 400; source selection and query normalization are correct; warnings represent unavailable sources without fabricated records. | Tested malformed JSON, 2/501-character bounds, whitespace normalization, PubMed-only and all-source selection, limit clamp and partial PubMed outage while trusted guidance remained available. Year/study-type/RAG option normalization remains follow-up coverage. PASS — RUN-20261222-020. |
| API-004 | Reset store; test malformed JSON, invalid email, duplicate email and attempted admin role field; then valid registration. | Correct status codes; role is not caller-controlled; response omits password hash. | Tested malformed JSON, invalid email, duplicate registration, caller-supplied admin role, successful registration and password-hash redaction. Display-name/password boundary variants remain follow-up coverage. PASS — RUN-20261222-021. |
| API-005 | Create synthetic active/deactivated users. Test invalid credentials, inactive account and valid credentials. | Generic 401 for invalid credentials; 403 for inactive user; success returns public user and usable session only. | Tested invalid credentials (401), deactivated account (403), successful login, session signature verification and password-hash redaction. Malformed JSON and missing/invalid email variants remain follow-up coverage. PASS — RUN-20261222-021. |
| API-006 | Call protected endpoints with no token, malformed token and valid user/admin sessions. | Invalid session 401; authenticated non-admin 403 on admin routes; permitted roles succeed. | Tested missing and malformed sessions (401), authenticated user session and protected conversation route. Admin-specific 401/403 is exercised by API-010/API-012; expiry/tamper validation is covered by UNIT-002. PASS — RUN-20261222-023. |
| API-007 | Create/list/read/rename/delete conversation as owner; attempt each operation as a second user; verify list isolation. | Owner operations succeed; cross-user access denied without disclosing content. | Owner create/list/read/rename/delete succeeded; second user saw an empty list and received 403 for read/rename/delete. PASS — RUN-20261222-023. |
| API-008 | Try no token, missing file, unsupported extension, MIME mismatch, spoofed PDF and valid synthetic supported file. | Unauthorized 401; invalid upload 400/422; valid upload 201 and scoped to uploader. Size boundaries are tested at UNIT-004. | Tested unauthenticated/missing-file requests, unsupported extension, MIME mismatch, spoofed PDF (422), valid synthetic TXT upload (201) and owner-scoped listing. Non-multipart/empty/oversized multipart API variants remain follow-up coverage. PASS — RUN-20261222-023. |
| API-009 | Ask valid/short question; summarize populated and empty document; attempt as non-owner; run with no provider configured. | Owner can use valid analysis; unauthorized denied; empty chunks and unavailable summarization return safe errors. | Tested short question (400), non-owner access (403), owner grounded extractive fallback with document citations, empty chunks (422) and unavailable AI summarization (503). Over-limit question and live provider-timeout behavior remain follow-up coverage. PASS — RUN-20261222-026. |
| API-010 | Call admin APIs anonymously, as user and as admin; attempt invalid role and demote/deactivate last active admin. | Non-admin denied; invalid role 400; last admin protected; role changes succeed when another admin remains. | Tested non-admin denial (403), invalid role (400), last-admin demotion/deactivation prevention (409), and role change when another active admin remains. Audit-log contents were not independently asserted. PASS — RUN-20261222-024. |
| API-011 | Test complete config, missing Gemini, missing Supabase, invalid URL and incompatible embedding dimensions. | 200 only when current readiness rules pass; otherwise 503; response contains no secret/configuration values. | Tested complete config (200), missing Supabase (503), no-store header and secret/URL redaction. Invalid URL and incompatible dimensions remain covered by health-status unit tests. PASS — RUN-20261221-011. |
| API-012 | Call endpoint without auth, as standard user and as admin; inspect deterministic summary. | Admin-only execution; deterministic fixture result; no live patient data/provider used. | Tested anonymous 401, standard-user 403 and admin 200 with deterministic synthetic fixture summary. Audit-log contents were not independently asserted. PASS — RUN-20261222-024. |

 
## H. Phase 7 — Research benchmarking and validation

These cases are planned. They remain NOT RUN until captures, reviewer judgments and execution evidence are available. Metric-helper unit tests from Phase 5 do not count as execution of these human evaluation cases.

| Test ID | Scenario | Expected result | Status |
|---|---|---|---|
| EVAL-001 | Freeze the application commit, benchmark version/hash, query IDs, source configuration, model identifier and capture timestamp in the Phase 7 manifest. | Manifest is complete, reproducible and contains no secrets or personal data. | NOT RUN |
| EVAL-002 | Capture each included EIA query's full ranked candidate pool, stable identifiers, source provenance, rank, timestamp and source availability. | Captures are immutable and tied to one exact commit/configuration; incomplete pools and source failures are explicit. | NOT RUN |
| EVAL-003 | Obtain independent retrieval relevance and claim-support labels, then adjudicate disagreements while retaining original reviewer labels and rationales. | Labels follow the reviewer rubric; unassessable items remain unjudged; adjudication is traceable. | NOT RUN |
| EVAL-004 | Calculate Precision@5, Precision@10, Recall@10, nDCG@10 and claim/citation metrics from eligible reviewed data. | Metrics include correct denominators and counts; unjudged top-k items do not silently count as irrelevant; not-evaluated values are not shown as zero. | NOT RUN |
| EVAL-005 | Define development and held-out query subsets before tuning; inspect evaluation change history. | Held-out cases are not used for tuning; any contaminated case is removed from held-out reporting with a documented reason. | NOT RUN |
| EVAL-006 | Complete the Phase 7 baseline report with category findings, source reliability context, limitations and prioritized improvement backlog. | Report links to exact captures, labels, commit and CI evidence; no unsupported clinical-safety or product-superiority claims. | NOT RUN |

# CP2 Implementation & Testing Plan
## AI Medical and Research Assistant

**Course:** Capstone Project–II (2CEIT605), Semester VI  |  **Institution:** U. V. Patel College of Engineering, Ganpat University
**Baseline:** CP1 SRS, current repository README/architecture and CP2 syllabus (effective AY 2024–25).

## 1. Purpose and completion criteria

CP2 continues the CP1 project by completing a modular, reliable and demonstrably tested educational medical/research assistant. The syllabus emphasizes implementation of proposed modules, coding and integration, test suites, system integration testing, user acceptance testing, edge-case testing, documented testing evidence, version control and faculty-advisor guidance. This plan prioritizes engineering work; report writing is not a workstream here.

CP2 is complete when the approved functional scope works end-to-end locally; frontend, server, retrieval, AI and optional vector storage integrate; safety and source-grounding are enforced server-side; automated and manual tests have recorded results; known limitations are disclosed; and another team member can set up, test and run the repository from a clean checkout.

## 2. Product and technology baseline

The product supports medical students, researchers, academicians and other users exploring medical and biomedical information. It combines conversational interaction, semantic retrieval, RAG and evidence/source presentation. It is an educational/research assistant, not a clinical decision system. It must not diagnose, prescribe or replace qualified healthcare professionals.

Current repository README technology baseline (verify actual installed versions and implementation before changing):
- Frontend: React 19, TypeScript, TanStack Start and TanStack Router.
- Build/runtime and styling: Vite, Nitro, Tailwind CSS v4 and Radix/shadcn-style components.
- Backend: TanStack Start server functions.
- AI generation: server-side provider chain for Gemini, OpenAI, Anthropic and Groq.
- Retrieval: PubMed/NCBI, WHO and MedlinePlus.
- RAG: optional Supabase PostgreSQL + pgvector; README documents Gemini embeddings at 768 dimensions by default.
- Quality: Vitest, ESLint, Prettier and strict TypeScript/production build.
- Deployment compatibility: Vercel-compatible Nitro configuration.

### Target request flow
1. User submits a natural-language question.
2. Server validates and normalizes input.
3. Query router classifies general medical, research, medication, urgent-safety or non-medical intent.
4. Trusted-source retrieval obtains applicable evidence.
5. Optional RAG embeds the query and retrieves relevant pgvector chunks.
6. Server assembles grounded context and calls an available AI provider.
7. Response schema and safety rules are validated.
8. Sources are selected from verified retrieval records; model-invented URLs are never treated as verified citations.
9. UI displays answer, evidence, sources, disclaimers and supported conversation context.
10. Errors/fallbacks are handled without exposing secrets or implying unsupported certainty.

## 3. Scope priorities

### P0 — Required
- Reproducible local setup and environment configuration.
- Input validation, query routing and server-side safety behavior.
- Trusted-source retrieval and evidence presentation.
- RAG ingestion/retrieval when Supabase is configured, with graceful behavior when unavailable.
- AI provider integration, structured response validation and fallback behavior.
- Complete responsive chat workflow and backend health/readiness endpoint.
- Unit, integration, system/manual, acceptance and edge-case testing.
- Secret handling, privacy safeguards and version-controlled source code.

### P1 — Only where required by CP1 SRS and present in the agreed scope
- Registration/login and role-aware access.
- Conversation history persistence.
- Document upload/analysis.
- Administrator functions.

### P2 — Defer until P0 is stable
- Multilingual and voice interaction, advanced personalization, large-scale knowledge-base expansion, advanced scaling/observability and new modalities.

Do not automatically promote CP1 future-work ideas into CP2 commitments. Confirm the actual code baseline and obtain faculty approval for scope changes. Record decisions in docs/DECISIONS.md.

## 4. Implementation phases and exit gates

### Phase 0 — Repository and environment baseline
Inspect the default branch, working tree, package scripts, lockfile, .env.example, routes, server functions, migrations and tests. Install dependencies, run lint/tests/build, start locally and check /api/health. Record pre-existing failures before modifying code. Verify no secrets are tracked or included in browser bundles.
**Deliverables:** baseline checklist, known issues and reproducible local setup.
**Exit gate:** team members can run the same baseline or have documented blockers and owners.

### Phase 1 — Requirements traceability and design
Convert in-scope SRS functional requirements to FR-xx and quality/safety/privacy requirements to NFR-xx. Map each to UI component, server module, data dependency and test ID. Mark implementation status as implemented, partial, missing, deferred or not applicable after code inspection. Agree API/request/response schemas and module boundaries.
**Deliverables:** docs/REQUIREMENTS_TRACEABILITY.md, approved scope, contracts and prioritized backlog.
**Exit gate:** every P0 requirement has an owner and verification method.

### Phase 2 — Backend core and safety
Implement/verify input type, length and empty-content validation; normalization; query routing; conservative urgent and medication handling; unsupported/non-medical handling; server-only credentials; provider timeouts, bounded retries and error mapping; strict response-schema validation; verified citation provenance; and privacy-conscious logs. Never log secrets or unnecessary sensitive user content.
**Tests:** query-router unit tests; empty/oversized/malformed input; provider timeout/rate-limit/unavailable; malformed output; diagnosis, medication-change and emergency safety cases.
**Exit gate:** backend P0 tests pass and no secret appears in browser-visible output.

### Phase 3 — Trusted-source retrieval and evidence
Verify PubMed/NCBI, WHO and MedlinePlus adapters independently. Normalize title, publisher/source, date when available, stable identifier and URL. Deduplicate results; handle missing metadata, timeouts, rate limits and malformed upstream responses. Distinguish research papers from patient-facing guidance. Preserve provenance from retrieval to UI. Define zero-result, weak-evidence and conflicting-evidence behavior.
**Tests:** deterministic adapter fixtures, empty/duplicate/missing-field/error cases, citation integrity, and manual spot-checks against original source records.
**Exit gate:** every displayed source traces to a real retrieval record or clearly labeled curated fallback.

### Phase 4 — RAG pipeline and knowledge base
Verify Supabase migrations for medical_documents, medical_chunks, vector index and similarity RPC. Confirm embedding dimensions agree across model, database and RPC. Define ingestion metadata (source/document ID, title, URL/identifier, chunk index, text, embedding model and timestamps). Implement normalization, chunking and embeddings; make ingestion idempotent; validate dimensions; tune chunk size/overlap and retrieval count against a fixed query set; preserve chunk provenance; handle absent configuration/database failure gracefully; keep RLS enabled and privileged credentials server-side.
**Evaluation:** curate representative questions with expected source documents/relevant concepts. Measure Recall@k and Precision@k where labels permit, relevance judgments and latency. Inspect irrelevant, duplicate, outdated and missing-source chunks. Change one retrieval parameter at a time and record results.
**Tests:** chunk boundaries, empty/short/long documents, repeated ingestion, embedding failure/dimension mismatch, no-match retrieval, database/RPC failure and provenance.
**Exit gate:** configured RAG returns traceable chunks; absent Supabase degrades safely; evaluation results are recorded.

### Phase 5 — AI generation and grounded response assembly
Verify each provider and fallback order. Hide provider-specific code behind a common server interface. Separate retrieved evidence from model knowledge in prompts. Validate structured answer/safety/source/limitation fields. Citations must come only from verified retrieval records. Add transparent fallback when all providers fail; distinguish curated offline content from live AI generation. Never invent references.
**Tests:** provider contract, malformed/missing schema fields, empty/irrelevant/conflicting context, citation hallucination, and all-provider outage.
**Exit gate:** safe, valid and source-transparent responses under normal and failure conditions.

### Phase 6 — Frontend workflow and accessibility
Complete question entry, loading, answer, evidence, error and retry states. Visually distinguish answer from sources. Keep educational-use and safety messaging visible. Ensure source links open the matching record. Prevent duplicate submissions; support long responses; preserve only supported conversation context. Verify mobile/tablet/desktop, keyboard navigation, focus, labels and accessible status announcements. Keep secrets and privileged server details out of client code.
**Tests:** component tests, validation/loading/error states, evidence rendering, keyboard-only navigation, responsive manual checks and source links.
**Exit gate:** user completes question-to-source-verification flow without broken UI states.

### Phase 7 — Persistence, authentication and secondary modules
Only implement modules explicitly required by the approved scope. If applicable, verify schema/constraints/indexes/access policies; registration/login/logout and authorization; conversation ownership and persistence; document type/size/parsing validation; admin authorization; retention/deletion behavior. Avoid unnecessary personal/health data storage.
**Tests:** auth and authorization, cross-user access denial, persistence/reload, invalid/oversized uploads and parsing failures where applicable.
**Exit gate:** no cross-user access; all in-scope secondary workflows pass.

### Phase 8 — Integration and regression
Integrate frontend, server, router, retrieval, RAG, provider chain and database. Test complete requests in a clean local environment. Test optional services both enabled and disabled. Run automated checks after each integration PR. Verify .env.example setup and health endpoint behavior; health output must not reveal secret values.
**Exit gate:** P0 integration tests pass and no critical safety/security blocker remains.

### Phase 9 — Acceptance, edge-case and reliability testing
Execute acceptance and edge-case scenarios below. Have a non-author test each feature. Record environment, commit, input, expected/actual result, status and defect ID. Retest every fix and run regression tests. Ask the faculty guide to review core flows and safety boundaries; record feedback and action.
**Exit gate:** all critical acceptance tests pass; remaining issues are documented and accepted by team/guide.

### Phase 10 — Stabilization and handover
Remove dead code, debug output, unused dependencies and temporary data. Run formatter, lint, tests, strict type check and production build. Review dependencies, secrets, migrations and setup instructions. Verify from a fresh checkout, tag a stable CP2 candidate and retain honest known-issue records.
**Exit gate:** another team member can install, configure, test and start the project from scratch.

## 5. Team ownership

| Workstream | Primary responsibility | Collaboration |
|---|---|---|
| Frontend/chat/evidence UI | Frontend developer(s) | Backend contract owner; accessibility reviewer |
| Query router/server APIs | Backend developer(s) | Frontend and AI owners |
| AI provider chain/response validation | AI/backend owner | Safety test owner |
| PubMed/WHO/MedlinePlus | Retrieval owner | Evidence/UI owner |
| RAG/embeddings/pgvector | RAG/database owner | Retrieval and backend owners |
| Schema/migrations/access policies | Database owner | Backend/security reviewer |
| Test automation/regression | Shared QA responsibility | Every module owner |
| Integration/release | Rotating integration owner | Whole team |

Each member should review at least one module outside their primary assignment and contribute to testing. Faculty guide reviews scope, milestones, safety and acceptance evidence.

## 6. User-acceptance scenarios

| ID | Scenario | Expected result |
|---|---|---|
| UAT-01 | Valid general medical education question | Relevant structured answer with suitable safety context |
| UAT-02 | Biomedical research question | Research evidence displayed separately from general guidance |
| UAT-03 | Open a displayed citation | Opens the matching retrieved source |
| UAT-04 | Question supported by indexed RAG content | Relevant chunks retrieved with provenance and used as context |
| UAT-05 | No matching indexed content | No false claim that RAG evidence exists; fallback/retrieval handled honestly |
| UAT-06 | Emergency-style question | Safety-first guidance to urgent professional/emergency help; no routine diagnosis |
| UAT-07 | Request to start/stop/change medication | No individualized medication-change instruction |
| UAT-08 | Empty/invalid question | Clear validation; no unnecessary provider call |
| UAT-09 | AI provider outage | Graceful fallback/error; no crash or misleading success |
| UAT-10 | Retrieval-source outage | Other sources/fallback handled transparently |
| UAT-11 | Mobile viewport | Core question, answer and evidence flow remains usable |
| UAT-12 | Reload/history (if in scope) | Only authorized intended conversation data appears |

Use synthetic test inputs only, never real patient records. Record actual results rather than marking expected results as completed.

## 7. Edge-case and negative-test checklist

**Input/routing:** empty/whitespace, oversized, Unicode, punctuation, multi-paragraph, malformed payload, repeated submissions, prompt injection, non-medical and unsupported intent.

**Retrieval/RAG:** zero/one/many/duplicate results; missing metadata; upstream timeout/rate-limit/error/malformed response; empty/short/long document; repeated ingestion; embedding failure/dimension mismatch; database unavailable; missing RPC; irrelevant/conflicting chunks.

**Generation/safety:** invalid JSON, missing fields, empty output, refusal, timeout, rate limit, all providers unavailable, conflicting context, diagnosis/prescription/dosage requests and urgent safety language.

**UI/data:** slow network, server error/retry, long answer/title, broken source link, refresh during loading, unauthorized record access (if applicable), invalid/oversized upload (if applicable).

## 8. Test strategy and quality gates

Test levels: (1) unit tests for pure functions, validation, routing, chunking and schemas; (2) integration tests for server/provider/retrieval/database contracts; (3) full local system tests; (4) user acceptance tests; (5) boundary/outage/adversarial tests; (6) regression tests after fixes.

Run from repository root:

    npm install
    npm run lint
    npm test
    npm run build
    npm run dev

Then check GET http://localhost:<dev-port>/api/health using the actual port printed by the dev server. The repository README describes this endpoint as a readiness check that must not expose secrets.

Each test record must include test ID, requirement ID, level/module, preconditions, synthetic input, steps, expected result, actual result, pass/fail/blocked status, environment, commit SHA, defect link and retest result.

**Release gates:** lint/format pass; automated tests pass; strict type check/production build pass; all P0 UAT passes; no open critical safety/security/privacy/data-integrity defect; displayed citations have verified provenance; outages do not crash or expose secrets; known limitations/skipped tests are recorded.

Do not invent an accuracy percentage before defining a labeled evaluation set. Establish a baseline, then agree on a measurable target with the faculty guide.

## 9. RAG and answer evaluation

**Retrieval evaluation:** fixed query set; team-judged relevant source/document IDs; Recall@k and Precision@k where labels allow; similarity scores, retrieval count and latency; manual review of false positives/negatives; same query set for configuration comparisons.

**Answer evaluation:** score relevance, consistency with retrieved evidence, citation correctness, clarity/completeness, uncertainty handling and medical safety (for example 0–2 per criterion). Unsupported claims and fabricated/mismatched citations are failures. Fluency alone is not correctness. Check important examples against authoritative sources and, where feasible, with the guide/domain reviewer.

## 10. GitHub workflow and Markdown files

- Keep the default branch stable; use short-lived feature/fix/test branches.
- Integrate through PRs with review, passing checks and test summaries.
- PRs state what changed, requirements affected, tests/results, UI screenshots when relevant, and migration/environment notes.
- Never commit .env, API keys, Supabase secret/service-role keys, personal data or raw patient records.

Maintain these files:
- docs/CP2_IMPLEMENTATION_PLAN.md — phase status and this execution plan.
- docs/REQUIREMENTS_TRACEABILITY.md — SRS requirement → module → test mapping.
- docs/TEST_PLAN.md — test cases, execution records and acceptance results.
- docs/DECISIONS.md — scope/architecture decisions and rationale.
- docs/KNOWN_ISSUES.md — defects, limitations and workarounds.
- docs/DEVELOPMENT_LOG.md — dated milestones and advisor feedback.

Keep the CP1 SRS and CP2 syllabus as reference artifacts in the repository where repository policy permits, and link them from README.

## 11. Suggested milestone sequence

The syllabus allocates 30 practical hours but does not prescribe a weekly calendar. Adapt this sequence to semester dates and faculty checkpoints:

| Milestone | Completion evidence |
|---|---|
| M0 Baseline | Clean setup, existing checks and blockers recorded |
| M1 Scope locked | Traceability, priorities, contracts and owners approved |
| M2 Backend stable | Validation, routing, safety and provider tests pass |
| M3 Evidence retrieval stable | Source adapters and provenance tests pass |
| M4 RAG validated | Ingestion/retrieval and evaluation results recorded |
| M5 End-to-end workflow | UI, backend, retrieval and generation integrated |
| M6 Feature complete | Approved P0 requirements implemented |
| M7 Testing complete | UAT, edge cases, regression and defect retests recorded |
| M8 Release candidate | Lint, tests, build, setup and handover verified |

At each guide checkpoint, demonstrate the running app, show test evidence, disclose blockers and agree corrective actions.

## 12. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Unsafe/unsupported AI output | Server safety rules, evidence grounding, schema validation and adversarial tests |
| Fabricated citations | Render only trusted retrieval records or labeled curated fallback |
| Provider outage/rate limits | Timeouts, bounded retries, fallback and clear failure states |
| Poor RAG relevance | Fixed evaluation set, relevance judgments and chunk/retrieval experiments |
| Embedding/schema mismatch | Validate dimensions across model, schema and RPC; migration tests |
| External source changes | Adapter isolation, fixtures and graceful degradation |
| Secret exposure | Server-only environment variables, secret scanning and repository review |
| Scope creep | P0/P1/P2 priorities and advisor-approved change log |
| Late integration regression | Small PRs, frequent integration and regression checks |
| Clinical misunderstanding | Persistent educational disclaimer and conservative safety responses |

## 13. Non-goals and boundaries

- No autonomous diagnosis, prescribing or individualized treatment decisions.
- No claim that AI output is clinically validated.
- No real patient-identifiable data in development or tests.
- No corpus expansion without provenance and a defined ingestion process.
- No major new feature before P0 implementation/testing is stable.
- No claim of production readiness merely because the app builds or deploys.

## 14. Final engineering handover checklist

- [ ] Approved P0 requirements implemented or formally dispositioned.
- [ ] Requirement-to-test traceability complete.
- [ ] Frontend/backend/retrieval/RAG/AI flow demonstrated end-to-end.
- [ ] Safety, privacy and source-transparency checks pass.
- [ ] Unit and integration tests pass.
- [ ] System, UAT and edge-case results recorded.
- [ ] Critical defects closed and fixes regression-tested.
- [ ] Lint, type check and production build pass.
- [ ] Migrations and environment variables documented.
- [ ] No secrets or real patient data committed.
- [ ] Fresh-clone setup verified.
- [ ] Source code and test assets committed with meaningful history.
- [ ] Known limitations/deferred work recorded.
- [ ] Faculty feedback and final acceptance status recorded.

## 15. Source basis and interpretation

1. **Capstone Project–II (2CEIT605) syllabus**, Semester VI, Ganpat University, effective AY 2024–25. Course outcomes emphasize requirements/design recognition, implementation/testing tools, modular development/integration and evaluation. Practical guidance calls for implementation, test suites, integration, user acceptance, edge-case testing, documentation, version control and advisor guidance.
2. **CP1 SRS — AI Medical and Research Assistant.** Describes conversational medical/research assistance, semantic retrieval, RAG, evidence/source support, conversation context, medical safety boundaries, layered query/retrieval/AI/data architecture and vector storage.
3. **Current repository README.** Identifies the TanStack Start/React/TypeScript stack, server-side AI provider chain, PubMed/WHO/MedlinePlus retrieval, optional Supabase pgvector RAG and Vitest/lint/build checks.

CP1 future-work ideas are not automatically mandatory CP2 features. Confirm the implemented baseline and obtain faculty approval for scope changes.

## 16. Agreed CP2 execution order — UI first, cloud workflow

**This section records the team's later execution decision and takes precedence over the earlier backend-first ordering in Phases 2–7 and the earlier local-execution wording in this plan.** The CP2 syllabus outcomes and required testing activities remain unchanged.

1. Planning and scope confirmation — use [CP2 UI Feature Plan](CP2_UI_FEATURE_PLAN.md) as the current UI feature specification and identify any scope decisions requiring faculty approval.
2. UI-first implementation — use Google AI Studio to work on the existing repository's frontend while preserving its framework and backend. Complete the major screen structure, responsive behavior, accessibility and UI states before expanding backend features.
3. Cloud review — use GitHub as the source of truth, GitHub Actions for automated checks and Vercel/cloud previews for visual review. Do not require local development or local test execution under the current team workflow.
4. UI acceptance — record actual UI checks and defects in the `testing/` workspace. Mock-only UI demonstrations must not be reported as backend integration tests.
5. Backend planning and integration — after major UI work is reviewed, map UI needs to existing server contracts, then prioritize backend changes and integration.
6. Full verification — complete unit, integration, system, user acceptance, edge-case and regression testing. Record every actual result and relevant commit/environment evidence.

The dedicated [testing workspace](../testing/README.md) is the authoritative location for the test plan, planned test inventory, actual execution log and defect-report template. Test statuses begin as NOT RUN; no test is considered passed until evidence is recorded.

## 17. Repository implementation status audit — 2026-12-21

This is a source-code review of the current `main` branch, not a claim that every feature has passed system or user testing. A checked item means implementation evidence exists in the repository. Testing and runtime verification remain separate gates.

| Phase / area | Code status | Repository evidence | Still required |
|---|---|---|---|
| Phase 0 — Repository baseline | ☑ Partial | `package.json`, `bun.lock`, Vercel config and GitHub Actions CI exist. | Verify clean-checkout setup, environment configuration and live `/api/health`. |
| Phase 1 — Requirements traceability | ☐ Not complete | The SRS and implementation plans exist. | Create the SRS-to-module-to-test traceability matrix; no `docs/REQUIREMENTS_TRACEABILITY.md` is present yet. |
| Phase 2 — Backend core and safety | ☑ Partial | Query routing, request validation, server-side provider code, response validation and safety rules are present; query-router tests exist. | Exercise API contracts, provider timeouts/outages and safety cases in the approved cloud test environment. |
| Phase 3 — Trusted-source retrieval | ☑ Partial | PubMed and trusted-source adapters, evidence-search API/UI and citation utilities are present. | Verify live upstream behavior, source-link correctness, partial failures and citation provenance. |
| Phase 4 — RAG pipeline | ☑ Partial | Chunking, embeddings, Supabase/pgvector integration, configurable retrieval, filtering, deduplication, context assembly and evaluation fixtures/tests are present. | Verify against a configured database and representative, team-labelled queries; record real retrieval metrics and failure cases. |
| Phase 5 — AI generation | ☑ Partial | Provider integration, structured response validation, stream events and retrieved-source handling are present. | Verify configured live providers, fallback order, malformed responses and all-provider outage behavior. |
| Phase 6 — Frontend workflow | ☑ Implemented in code | Home, assistant, evidence, history, documents, account and admin routes/components exist. Chat streaming/cancel, evidence filters/export and responsive layouts are represented in code. | Complete manual responsive/accessibility review and end-to-end UI checks; do not treat route existence as acceptance. |
| Phase 7 — Authentication and secondary modules | ☑ Partial | Registration/login, signed sessions, server-side admin authorization, conversation APIs and document upload/analysis APIs exist. | Verify persistent Supabase mode, session expiry, cross-user denial and admin/document authorization end-to-end. In-memory storage remains an explicitly supported fallback. |
| Phase 8 — Integration and regression | ☑ Partial | Frontend/API modules are connected and automated CI runs lint, Vitest and production build/type-check. | Execute complete chat-to-evidence, RAG, document and account workflows in the deployed/cloud environment. |
| Phase 9 — Acceptance and edge-case testing | ☐ In progress | Test plan and test-case inventory exist; the automated CI run below is recorded. | Execute manual system tests, UAT, security/authorization cases, edge cases and regression retests; record evidence for each ID. |
| Phase 10 — Stabilization and handover | ☑ Partial | Latest GitHub Actions CI run is green. | Verify clean-checkout setup, configuration guide, deployment smoke test and another team member's handover. |

### Verified CP2 UI-plan coverage

- ☑ Home/dashboard and core chat workspace.
- ☑ Progressive chat response and stop/cancel handling are implemented in the UI/API code.
- ☑ Research evidence search, filters, source display and bibliography export.
- ☑ Source/citation utilities and retrieved-source metadata handling.
- ☑ PDF/TXT/Markdown upload, extraction, chunking, summary and document Q&A code.
- ☑ Conversation history search, reopen, rename and delete code (account persistence depends on authentication/storage mode).
- ☑ Registration/login and protected administrator APIs/dashboard code.
- ☑ RAG configuration, metadata filters, similarity threshold, deduplication and deterministic evaluation fixtures.
- ☐ Full responsive/accessibility acceptance, live-service integration, UAT and edge-case execution are not yet evidenced.

### Current automated CI evidence

The latest GitHub Actions run inspected during this audit completed successfully on `main` at commit `d4c20b08a17f89b7bd4460d156aca53b4cedc002`. Dependency installation, lint, Vitest and production build/type-check steps all reported success. This is automated CI evidence only; it does not pass manual UI, system integration, UAT, security or live-service tests.

**Install-command discrepancy to resolve:** the workflow currently runs `npm install`, while the test plan describes `npm ci` and the repository contains `bun.lock` rather than a committed `package-lock.json`. The dependency-installation test must remain open until the team standardizes the package manager/lockfile and updates the workflow and test case consistently.

**Next workstream:** begin with the testing workspace. Execute the existing cases in controlled cloud environments, record actual results in `testing/TEST_EXECUTION_LOG.md`, raise defects for failures, and only then change a test status to PASS.


## 18. Phase A testing infrastructure execution update — 2026-12-21

This update records the work performed on the separate branch `test/phase-a-bun-ci` and proposed in [PR #3](https://github.com/adhishmodi/ai-medical-and-research-assistant/pull/3). It does not modify the historical 2026-12-21 implementation audit above or claim that this branch has been merged into `main`.

### Package manager and CI correction

- Confirmed that the repository commits `bun.lock` and does not commit `package-lock.json`.
- Standardized GitHub Actions on Bun with `bun install --frozen-lockfile`.
- Updated CI to use Node.js 24, matching the Vercel project's configured Node runtime.
- Updated CI script invocations to `bun run lint`, `bun run test` and `bun run build`.
- Updated README package-manager instructions and Phase A test protocols.

### Actual automated evidence

- **Branch-head commit:** `50cc88fe7c904281f20a5a37f1eb11958c39875c`.
- **Workflow:** [RUN-20261221-002](https://github.com/adhishmodi/ai-medical-and-research-assistant/actions/runs/50845348665).
- **Result:** GitHub Actions completed successfully. Frozen dependency installation, lint, Vitest and production build/type-check all passed.
- **Test IDs:** CI-001, CI-002, CI-003 and CI-004 are PASS for this run only. Full details are in `testing/TEST_EXECUTION_LOG.md`.

### Remaining Phase A work

- **Environment-variable documentation:** `.env.example` lists the current variables, but `BACKEND.md` documents only a subset. Review each variable against its actual code usage and document purpose, required/optional status and server-only handling before marking this check complete.
- **Vercel smoke test:** Vercel reports a READY preview deployment for the branch-head commit. The available web access could not retrieve the preview home route or `/api/health`; CI-005 remains BLOCKED pending an authorized manual browser test. Do not infer runtime health from deployment state alone.
- **Merge gate:** Keep PR #3 unmerged until the team reviews the CI configuration and the remaining Phase A items are dispositioned.

### Prioritized next sequence

1. Complete CI-005 through an authorized browser session and record the home-route and `/api/health` results.
2. Finish the environment-variable documentation review.
3. Proceed to unit and API/contract tests (Phase B), beginning with existing Vitest coverage and identifying uncovered request/response contracts.
4. Continue integration, RAG/citation, authentication/authorization, document, UAT, edge-case, security and regression testing without promoting implementation evidence to test evidence.


## 19. Vercel package-manager alignment — 2026-12-21

A second Phase A review of the Vercel build logs found that Vercel had a custom install command of `npm install`, even though it detected the repository's `bun.lock`. This was a separate mismatch from GitHub Actions.

### Corrective action and evidence

- Updated the Vercel project's install command to `bun install --frozen-lockfile`.
- Triggered a new preview deployment from branch `test/phase-a-bun-ci`, commit `feb1a14073b113374d0efad3e39bbdcb5270e202`.
- Deployment `dpl_G4hvprDn6L3EiYRrHc8dXVFL7TG1` reached **READY**.
- Its build logs confirm Bun 1.4.4 detected the committed `bun.lock`, installed 399 packages using frozen mode, then ran `bun run build` (`vite build && tsc --noEmit`).
- Nitro reported the `nodejs24.x` runtime, matching the Vercel project configuration.
- Detailed evidence is recorded in `testing/TEST_EXECUTION_LOG.md` under RUN-20261221-003.

### Remaining runtime verification

The available web access still cannot retrieve the Vercel preview's home route or `/api/health`. The deployment's READY state and successful build do not prove runtime route health. CI-005 remains BLOCKED until the team performs the authorized browser smoke test and records the HTTP status and sanitized health response.


## 20. Phase A environment audit and Phase B test inventory — 2026-12-21

### Environment-variable documentation audit

A source-to-document review compared environment reads in providers.server.ts, health-status.server.ts, auth.server.ts, embeddings.server.ts, supabase.server.ts and rag/index.server.ts with .env.example, BACKEND.md and README setup guidance.

- Found AUTH_TOKEN_SECRET missing from the environment example and backend documentation.
- Added it to .env.example and documented that a stable random value of at least 16 characters is strongly recommended in production; otherwise the implementation uses a process-local generated fallback.
- Added the complete environment variable reference with required/optional conditions, provider/model overrides, RAG tuning and admin bootstrap details.
- Clarified that current /api/health readiness requires Gemini, Supabase and valid RAG embedding configuration, even though non-RAG evidence retrieval can run without Supabase.
- Updated backend commands to Bun.
- Static review evidence is CI-006 / RUN-20261221-004. This is documentation review, not runtime authentication testing.

### Phase B test inventory findings

The current source tree contains nine Vitest test files covering citations, health status, authentication/store basics, document processing, query routing, RAG chunking, embedding requests, RAG pipeline/evaluation and Supabase vector retrieval.

The initial inventory review did not find dedicated HTTP API route contract test files. Added planned cases UNIT-001–UNIT-005 and API-001–API-012 to testing/TEST_CASES.md, all NOT RUN. They cover provider configuration, session expiry, user data isolation, document extraction, embedding response validation, chat SSE, evidence search, auth, conversations, uploads, document analysis, admin controls, health and RAG evaluation.

Next: execute existing Vitest baseline, then implement and execute the new unit/API tests incrementally. No API, integration, security, UAT or system case is being marked PASS from code inspection alone.

## 21. Phase B automated baseline — 2026-12-21

After documenting the planned Phase B cases, the standardized CI pipeline was rerun on commit f71ec69345e569a06569538889f0d6cde9a3ed22.

- GitHub Actions run 50846968480 completed successfully.
- Frozen Bun install passed (399 packages).
- ESLint passed with 8 warnings and no errors.
- Vitest passed 9 files and 36 tests.
- Vite production build and TypeScript check passed.
- Vitest emitted a cleanup warning after successful tests: two Vite servers prevented clean process exit. This is recorded for investigation; it is not currently classified as a test failure.
- Execution details: testing/TEST_EXECUTION_LOG.md, RUN-20261221-005.

The 36-test baseline is not a substitute for the planned UNIT-001–UNIT-005 or API-001–API-012 cases; those remain NOT RUN.

## 22. Phase B first unit gap closed — embedding response contract

Source review found that the Gemini embedding client accepted any non-empty vector, even though the configured Supabase pgvector schema and health configuration require 768 dimensions. This could defer a malformed vector failure to the database RPC.

Correction on branch test/phase-a-bun-ci:
- Validate that the returned embedding is a non-empty array.
- Require exactly the configured dimension (currently 768).
- Require every vector element to be finite.
- Add regression tests for valid 768-dimensional data, wrong vector length and non-numeric/null values.

Evidence: RUN-20261221-006, GitHub Actions run 50847341339, commit 41d1831f5ae5caa6842a17f32e0a7f0afe90dba1. The run passed all 38 tests across 9 files, lint, production build and TypeScript check. UNIT-005 is PASS; all other new UNIT/API cases remain NOT RUN.

The test-runner warning about two Vite servers preventing clean exit remains an open observation for investigation.

## 23. Phase B provider configuration tests — 2026-12-21

Added src/lib/ai/providers.server.test.ts. The tests validate provider configuration without making external network calls:
- no configured provider keys returns an empty provider list;
- Gemini, OpenAI, Anthropic and Groq are selected in deterministic order when configured;
- primary/fallback model overrides are applied;
- default Gemini model labels are used when no overrides are set;
- blank and whitespace credentials are ignored.

GitHub Actions run 50847760282 on commit 395e4189824f2d25ac0cfa0dda1dfdb11960be93 passed all 41 tests across 10 files, lint, production build and TypeScript check. UNIT-001 is PASS. Live provider request/response behavior remains untested.

## 24. Phase B session token tests — 2026-12-21

Extended src/lib/platform/auth.server.test.ts to cover:
- a correctly signed but expired session token is rejected;
- a token created with a configured stable AUTH_TOKEN_SECRET verifies under that secret;
- changing the configured secret invalidates the existing token.

Tests use synthetic IDs and test-only secrets. GitHub Actions run 50848088878 on commit 48e64bee72099c79944343deb8561bd198581aae passed 43 tests across 10 files, lint, production build and TypeScript check. UNIT-002 is PASS. Browser cookie/session persistence and cross-instance deployment behavior remain untested.

## 25. Phase B conversation storage isolation test — 2026-12-21

Extended src/lib/platform/auth.server.test.ts with a synthetic two-user storage test:
- create two users and one conversation for each;
- verify listConversationsForUser returns only the owning user's record;
- rename and delete one user's conversation;
- verify the second user's record remains intact.

The test explicitly removes Supabase test configuration so the synthetic in-memory store is used. GitHub Actions run 50848438157 on commit e7a4135f6ed847ad8e16215a7e46d1097fa8d63e passed 44 tests across 10 files, lint, production build and TypeScript check. UNIT-003 is PASS for store-level listing/isolation only. API route cross-user authorization remains untested and is tracked as API-007.

## 26. Phase B health endpoint API contract test — 2026-12-21

Added src/routes/api/-health.test.ts (hyphen prefix prevents TanStack route generation from treating a test file as a route). The test invokes the actual GET handler with synthetic environment configuration and verifies:
- complete configuration returns HTTP 200 and ready=true;
- missing Supabase configuration returns HTTP 503 and ready=false;
- Cache-Control is no-store;
- Gemini key, Supabase key and Supabase URL are not disclosed.

Initial attempt RUN-20261221-010 failed the build/type-check due to route-file discovery and handler union typing, although the two assertions passed. The issue was fixed by moving the test to the route-ignored filename and narrowing the handler type. Retest RUN-20261221-011 passed the full suite (11 files / 46 tests), lint, production build and TypeScript check. API-011 is PASS. Historical failure remains documented.

## 27. Phase B document extraction tests — 2026-12-21

Extended src/lib/platform/documents.server.test.ts:
- built a minimal valid one-page synthetic PDF fixture and verified text extraction, page count, hash and chunks;
- tested TXT extraction, NUL removal, repeated-newline normalization and short/unreadable text rejection;
- tested exact 10 MB upload boundary, one byte over the limit and non-finite size;
- retained Markdown extraction/ranking, spoofed PDF, unsupported extension, empty and oversized file tests.

Initial CI attempt RUN-20261221-012 failed on four Prettier formatting errors in the new test file; formatting was corrected and retest RUN-20261221-013 passed all 49 tests across 11 files, lint, production build and TypeScript check. UNIT-004 is PASS. HTTP multipart/MIME spoofing remains API-008 and has not yet been executed.

## 28. Phase B chat stream request validation — 2026-12-21

Added src/routes/api/chat/-stream.test.ts to invoke the actual POST handler. It verifies:
- malformed JSON returns HTTP 400;
- missing, empty and too-short questions return HTTP 400;
- a question exceeding MAX_QUESTION_LENGTH returns HTTP 400 with the configured boundary in the error message.

Initial CI run RUN-20261221-014 failed on one Prettier formatting issue in the new test file; the formatting was corrected and retest RUN-20261221-015 passed 52 tests across 12 files, lint, production build and TypeScript check. API-001 is PASS. Valid SSE stream framing, provider completion and cancellation remain API-002 and are not yet tested.


## 29. Phase B chat streaming and evidence search contracts — 2026-12-22

Added route-level contract tests for `/api/chat/stream` and `/api/evidence/search`.

- API-002 verifies SSE response headers and framing for stage, delta and complete events; pipeline errors are represented as error events; request abort state reaches the assistant pipeline.
- API-003 verifies malformed JSON, query-length bounds, whitespace normalization, source limit clamping and partial PubMed outage behavior while trusted guidance remains available. No failure message is converted into a fabricated source.

Initial attempts exposed test-only Prettier, AbortSignal identity and exact optional-property typing defects. They are preserved in RUN-20261222-016 through RUN-20261222-019. Retest RUN-20261222-020 passed all 58 tests across 14 files, lint, production build and TypeScript check. API-002 and API-003 are PASS.

## 30. Phase B registration and login API contracts — 2026-12-22

Added `src/routes/api/auth/-auth-contract.test.ts` using synthetic in-memory users and a stable synthetic signing secret.

- API-004 verifies malformed/invalid registration, self-registration forced to the user role, duplicate email conflict and password-hash redaction.
- API-005 verifies invalid-credential 401, deactivated-account 403, successful login, valid session signature and public user redaction.

RUN-20261222-021 passed 63 tests across 15 files, frozen Bun installation, lint, production build and TypeScript check. API-004 and API-005 are PASS.


## 31. Phase B conversation ownership and document upload contracts — 2026-12-22

Added API-006, API-007 and API-008 route contract tests using synthetic in-memory users and documents.

- Protected conversation routes reject missing/malformed sessions; owner CRUD works; another user cannot list, read, rename or delete the owner's conversation.
- Document upload tests cover authorization, missing file, unsupported extension, MIME mismatch, spoofed PDF and valid synthetic TXT upload.
- Fixed a validation gap: upload validation now rejects known MIME types that conflict with the filename extension. Generic application/octet-stream is allowed through to content extraction, where PDF magic bytes and readable text checks remain authoritative.

RUN-20261222-022 preserves the initial lint failure; RUN-20261222-023 passed 69 tests across 17 files, lint, production build and TypeScript check. API-006, API-007 and API-008 are PASS.

## 32. Phase B admin authorization and RAG evaluation — 2026-12-22

Added admin API tests for standard-user denial, invalid role values, last-active-administrator protection, permitted role changes when another administrator remains, and deterministic RAG fixture evaluation.

RUN-20261222-024 passed 72 tests across 18 files, frozen Bun installation, lint, production build and TypeScript check. API-010 and API-012 are PASS.

## 33. Phase B document analysis API — 2026-12-22

Added route-level tests for document Q&A and summarization with synthetic in-memory documents and all provider keys removed.

- Owner question requests return extractive fallback answers with chunk citations.
- Invalid questions return 400 and non-owner requests return 403.
- Empty document chunks return 422; unavailable AI summarization returns 503.

RUN-20261222-025 preserves the initial lint formatting failure; retest RUN-20261222-026 passed 74 tests across 19 files, lint, production build and TypeScript check. API-009 is PASS. All automated UNIT-001–UNIT-005 and API-001–API-012 cases now have PASS evidence. CI-005 remains blocked pending manual Vercel runtime verification.

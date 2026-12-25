# Feature Gap Analysis

**Project:** AI Medical and Research Assistant  
**Compared against:** [Feature Requirements](FEATURE_REQUIREMENTS.md)  
**Repository reviewed:** `main`  
**Review type:** Static source, route, component, migration/documentation and recorded-test inspection  
**Status date:** 2026-12-25

---

## 1. Purpose and status definitions

This document maps the prioritized P0–P3 feature requirements to the implementation visible in the repository. It identifies what is implemented in code, what is only partially covered, what is not evidenced in the reviewed repository, and what still requires runtime or acceptance verification.

This is a **repository inspection**, not a fresh execution of the application. A source file or UI route proves that implementation exists; it does not prove that the complete feature works in a deployed environment.

### Status meanings

| Status | Meaning |
|---|---|
| **Implemented – code evidence** | Relevant implementation is present in the reviewed source. It still requires the appropriate tests before being called verified. |
| **Partially implemented** | Some required behavior exists, but important parts, quality, coverage or acceptance criteria are incomplete. |
| **Missing / not evidenced** | No implementation was identified in the reviewed repository paths and documentation. |
| **Implemented, verification pending** | The implementation is present, but required integration, live-runtime, UI or acceptance evidence is absent or blocked. |
| **Deferred by scope** | The feature is intentionally outside the current capstone commitment. |

Do not interpret “missing / not evidenced” as proof that no code exists anywhere in the repository; it means no sufficient evidence was found during this review.

## 2. Executive summary

The repository is substantially more feature-rich than the minimum P0 prototype described in the feasibility conclusion. It already contains the main conversational assistant, PubMed and trusted-source retrieval, optional RAG, structured AI response handling, evidence browsing/comparison, document analysis, research history, authentication, administrator screens and Markdown/BibTeX export.

The main remaining gaps are therefore not simply a lack of screens. They are concentrated in **verification, retrieval quality measurement, evidence provenance, clinical/scientific interpretation safeguards and operational acceptance**.

Key findings:

1. The core assistant workflow is implemented across the home, assistant, server pipeline, retrieval adapters, optional RAG and evidence presentation.
2. Query routing and input validation exist, but routing is deterministic term matching and needs broader phrase coverage and evaluation.
3. PubMed records and WHO/MedlinePlus guidance are retrieved separately; the PubMed adapter provides PMID, title, journal, year, abstract, URL and publication type.
4. Optional RAG indexes retrieved abstracts and guidance descriptions into chunks, stores source metadata and supports similarity retrieval. It is not a comprehensive full-text biomedical corpus.
5. Generated answer sources are replaced with retrieved source records and URLs are restricted to safe HTTP(S), but the system does not yet provide sentence/claim-level attribution to the exact supporting passage.
6. The evidence explorer supports filters, sorting, source selection, side-by-side metadata comparison and BibTeX/Markdown export. This is more than a basic prototype.
7. Document upload, extraction, summarization and chunk-cited Q&A are implemented, with API contract tests recorded for important boundaries.
8. Local and account conversation history are implemented, but durable persistence depends on Supabase configuration; the account page explicitly documents an in-memory mode.
9. The test log records passing automated quality gates and selected unit/API contracts, but UI manual tests and deployed route/health smoke tests remain unverified or blocked in the reviewed test records.
10. The current feature set should be stabilized and tested before adding P3 clinical or production capabilities.

## 3. P0 – Essential feature gap analysis

| ID | Requirement | Status | Repository evidence and gap |
|---|---|---|---|
| P0.1 | Natural-language question input and validation | **Implemented – code evidence** | Home composer at `src/routes/index.tsx`; assistant composer at `src/routes/assistant.tsx`; server validation in `src/lib/assistant.functions.ts` and `src/routes/api/chat/stream.ts`. Minimum length and 2,000-character maximum are enforced server-side. UI test execution remains pending. |
| P0.2 | Query classification and routing | **Partially implemented** | `src/lib/query-router.server.ts` classifies general medical, research, medication, urgent-safety and non-medical queries. Urgent and medication routes are safety-first. Classification relies on fixed keyword lists; ambiguous wording, synonyms and multilingual input need evaluation and improvement. |
| P0.3 | PubMed/NCBI, WHO and MedlinePlus retrieval | **Implemented – code evidence; runtime verification pending** | `src/lib/pubmed.server.ts` calls NCBI E-utilities and extracts PMID, title, journal, publication year, abstract, URL and publication types. `src/lib/trusted-sources.server.ts` retrieves MedlinePlus and WHO topics and validates source domains. Failures are handled through partial retrieval paths. Live provider/source availability and representative relevance have not been freshly verified in this review. |
| P0.4 | Evidence-grounded structured AI answers | **Implemented – code evidence; runtime verification pending** | `src/lib/assistant-core.server.ts` builds evidence context, calls the provider chain, validates the response shape and has a curated offline fallback explicitly labeled `offline_fallback`. The prompt prohibits diagnosis, prescription and invented citations. Live provider output quality and safety still require integration and acceptance tests. |
| P0.5 | Source/reference presentation | **Partially implemented** | `src/components/AnswerPanel.tsx`, `SourceCard.tsx` and `ResearchReport.tsx` present source records and metadata. `mergeRetrievedSources` uses retrieved records, safe URLs and URL deduplication. Stable PMID is embedded in PubMed URLs/descriptions but is not a dedicated first-class field in the common source type. Claim-to-passage mapping is not implemented in the assistant answer flow. |
| P0.6 | Optional RAG with graceful non-RAG operation | **Implemented – code evidence; live database verification pending** | `src/lib/rag/index.server.ts`, `embeddings.server.ts`, `chunking.ts`, `pipeline.ts` and `supabase.server.ts` implement chunking, 768-dimensional Gemini embeddings, source metadata, content-hash idempotency and vector retrieval. The assistant continues when RAG is unconfigured or retrieval fails. RAG indexes retrieved abstracts/guidance snippets rather than a broad full-text corpus. |
| P0.7 | Educational-use and medical safety boundary | **Implemented – code evidence; behavior verification pending** | `src/components/SafetyNotice.tsx` and `SAFETY_NOTICE` display the boundary. Server prompts and safety-first routing prohibit diagnosis and individualized medication changes and direct urgent cases to professional/emergency care. Need manual adversarial and edge-case verification, including classifier misses and provider fallback. |
| P0.8 | Complete end-to-end user journey and states | **Partially implemented; acceptance verification pending** | `src/routes/assistant.tsx` implements streaming stages, loading, cancellation, retry/fallback and follow-up context. Evidence and source views exist. Automated API tests cover stream contracts, but the complete live UI-to-provider/retrieval/RAG journey and manual UAT are not evidenced as passed. |
| P0.9 | Operational/release checks, secret handling, health endpoint and handover | **Partially implemented; runtime verification pending** | Server-side provider and Supabase configuration, `/api/health`, README setup guidance and CI checks exist. The test log records CI install/lint/test/build passes, but CI-005 deployed route/health smoke testing remains blocked in the latest reviewed execution records. Clean-checkout handover and full security review need recorded evidence. |

### P0 conclusion

The P0 product capabilities are largely represented in code. The core P0 gap is **verification and closure**, not a wholesale implementation restart. P0 should not be marked complete until the team records a successful integrated question-to-answer-to-source journey, manual safety/edge-case checks, deployed health/home-route checks and acceptance evidence.

## 4. P1 – Important improvement gap analysis

| ID | Requirement | Status | Repository evidence and gap |
|---|---|---|---|
| P1.1 | Retrieval relevance, query expansion and benchmark | **Partially implemented** | PubMed and MedlinePlus build fallback keyword queries. Evidence search computes a simple token-overlap relevance score and the RAG pipeline supports similarity thresholds and filters. The repository has RAG evaluation support, but a fixed, human-labeled biomedical query set with recorded Precision@K/Recall@K and review of false positives/negatives is not evidenced as complete. |
| P1.2 | Stable source provenance and claim-to-source mapping | **Partially implemented** | PubMed PMID and source URLs are retained; RAG chunks preserve document/source metadata and chunk content; document Q&A returns chunk citations. However, the normal assistant answer response has a source list, not claim-level source IDs or passage references attached to each important claim. Manual claim audits are not evidenced as complete. |
| P1.3 | Structured comparison of study characteristics | **Partially implemented** | `EvidenceComparison.tsx` compares source title, organization, category, year, study type, relevance/evidence metadata and description. It does not extract a consistent population, sample size, intervention/exposure, comparator, outcomes/effect estimates and limitations schema across studies. Missing data should remain explicitly unavailable. |
| P1.4 | Contradictory evidence and uncertainty | **Partially implemented** | The assistant system prompt instructs synthesis of agreement/disagreement and limitations; the answer has considerations. There is no clearly evidenced deterministic conflict-detection or structured contradiction report. Quality depends on model synthesis and retrieved context; it needs curated test cases and review. |
| P1.5 | Publication freshness and evidence context | **Partially implemented** | Publication year is extracted from PubMed and shown in source/evidence views; evidence explorer supports year-from/year-to filtering and newest/oldest sorting. Freshness is not the same as evidence quality; no comprehensive freshness policy or explicit retrieval timestamp is evidenced across all answer/source cards. |
| P1.6 | Integration, security, accessibility and UAT verification | **Partially implemented; verification pending** | The repository has API contract tests for chat streaming, evidence search, authentication, conversations, documents, admin and health. Test execution records show selected automated cases passing. UI-001 onward remain listed as NOT RUN in the test inventory; deployed route/health smoke testing remains blocked. A complete manual accessibility/security/UAT record is not evidenced. |
| P1.7 | Documentation and requirement traceability | **Partially implemented** | README, PROJECT_SPEC, BACKEND, CP2 plan, UI plan, testing workspace and feasibility-derived feature requirements exist. `docs/REQUIREMENTS_TRACEABILITY.md` was not found at the reviewed path. The new feature list is not yet mapped item-by-item to implementation files, test IDs, owners and results. Architecture and scope consistency should be maintained. |

### P1 conclusion

The largest quality improvements are claim-level provenance, a labeled retrieval benchmark, richer study extraction and explicit contradiction handling. The existing comparison and RAG tools provide a foundation, but should not be described as validated evidence grading or full claim verification.

## 5. P2 – Optional feature gap analysis

| ID | Requirement | Status | Repository evidence and gap |
|---|---|---|---|
| P2.1 | Research report export | **Implemented – code evidence** | `src/components/ResearchReport.tsx` exports Markdown and supports print; `src/lib/citations.ts` and `src/routes/evidence.tsx` support BibTeX and Markdown bibliography export. Exports include references and educational-use messaging. Export correctness should still be manually checked. |
| P2.2 | Research history and saved work | **Implemented – code evidence; persistence conditional** | `ResearchHistory.tsx`, `src/routes/history.tsx` and conversation APIs support local browser history and account-saved conversations, including search, rename and delete. The account page notes that server memory is used when Supabase is not configured; durable persistence requires configured Supabase and applied migrations. |
| P2.3 | Document upload and question answering | **Implemented – code evidence; runtime verification pending** | `src/routes/documents.tsx` supports PDF/TXT/Markdown upload, extraction, summary and chunk-cited Q&A. API-008 and API-009 test records include upload boundaries, ownership and document analysis contracts. Full live storage, UI, cross-user and document lifecycle acceptance still require runtime evidence. |
| P2.4 | Advanced search controls | **Implemented – code evidence** | `src/routes/evidence.tsx` includes source-type, year-from/year-to, study-type and sort controls; server route validates/clamps input. RAG controls also support source/year/study filters. Need manual usability checks and source-specific filter behavior review. |
| P2.5 | Evidence visualizations | **Partially implemented** | Side-by-side metadata comparison exists in `EvidenceComparison.tsx`. No evidence was found of a validated study-level quantitative synthesis or data-grounded pooled-effect visualization. Current source metadata comparison is not a meta-analysis. |
| P2.6 | Additional AI provider options | **Implemented – code evidence; live provider verification pending** | `src/lib/ai/providers.server.ts` implements a provider abstraction and the README documents Gemini, OpenAI, Anthropic and Groq. Provider configuration selection has unit-test evidence; live output compatibility, failover ordering and outage behavior for every provider are not all demonstrated by the reviewed records. |

### P2 conclusion

Several features originally classified as optional already exist in the repository. They should be treated as implemented capabilities only after their actual configuration and acceptance evidence are confirmed. Avoid adding duplicate functionality; prioritize verification, reliability and documentation.

## 6. P3 – Future enhancement gap analysis

| ID | Requirement | Status | Recommendation |
|---|---|---|---|
| P3.1 | Broad full-text biomedical corpus | **Deferred by scope** | Current RAG ingests retrieved abstracts and trusted-source descriptions. Any expansion requires permitted sources, licensing/access review, background ingestion, deduplication, update controls and coverage evaluation. |
| P3.2 | Advanced multi-agent research workflows | **Deferred by scope** | No dedicated multi-agent research orchestration was evidenced in the reviewed assistant pipeline. Keep outside the capstone unless separately approved and evaluated. |
| P3.3 | Voice interaction | **Deferred by scope** | No voice input/output implementation was evidenced. |
| P3.4 | Medical image/imaging-file interpretation | **Deferred by scope** | No image interpretation workflow was evidenced. Requires separate dataset governance, validation and specialist oversight. |
| P3.5 | Personal health-record management | **Deferred by scope** | Current document and conversation features are not a longitudinal personal health record. Do not expand into real patient data without a separate privacy/security assessment. |
| P3.6 | Clinical documentation and EHR integration | **Deferred by scope** | No clinical scribing or EHR integration was evidenced. Requires separate interoperability, privacy, oversight and regulatory review. |
| P3.7 | Predictive or clinical decision-support functions | **Deferred / explicitly excluded** | Do not implement within the current educational prototype. Requires independent clinical evidence, validation, oversight and regulatory assessment. |
| P3.8 | Production-scale multi-user service | **Deferred by scope** | Existing authentication and storage modules do not establish production readiness. Availability, monitoring, backup/restore, incident response, privacy/security and operating-cost plans need a separate workstream. |

## 7. Verification evidence reviewed

The repository's testing workspace contains a test inventory and chronological execution log. The latest reviewed records include:

- CI-001 through CI-004: frozen Bun install, lint, Vitest and production build/type-check recorded as passing in the reviewed CI runs.
- API-001 through API-003: chat request validation, SSE contract and evidence-search contract recorded as passing.
- API-004 and API-005: registration/login contract tests recorded as passing.
- API-006 through API-008: conversation ownership and document upload contract tests recorded as passing.
- API-009: document summary/Q&A contract tests recorded as passing.
- API-010 and API-012: admin authorization and RAG evaluation API tests recorded as passing.
- API-011: health endpoint contract test recorded as passing.
- UNIT-001 through UNIT-005: provider configuration, session signing/expiry, conversation-store isolation, document extraction and embedding validation recorded as passing.

The test log also preserves earlier failed attempts and their retests. Those failures were largely test-formatting, harness or assertion issues and should not be erased from the history.

**Important outstanding verification:**
- UI test cases UI-001 through UI-015 are listed as NOT RUN in the reviewed test inventory.
- CI-005 deployed home-route and `/api/health` smoke test is recorded as BLOCKED pending authorized runtime access.
- Live AI provider generation and full provider failover are not established by provider-configuration unit tests.
- Live Supabase-backed persistence, RAG ingestion/retrieval and cross-user authorization in the deployed environment need separate evidence.
- Manual source-claim verification, retrieval benchmark results, accessibility checks and user-acceptance results are not established by the automated CI passes.

Recorded test counts and statuses are tied to their specific commit/branch in the execution log. They should not be silently treated as proof for a different later commit. Before release, rerun the current `main` commit and record its SHA.

## 8. Prioritized remaining work

The following order minimizes unnecessary feature development and closes the most consequential gaps first.

### Workstream A — P0 verification closure

1. Run the full current-main quality gate from a clean checkout: frozen Bun install, lint, tests and production build/type-check.
2. Complete the deployed home-route and `/api/health` smoke test with authorized access; record the deployment URL, commit SHA, HTTP status and sanitized response.
3. Execute the complete user journey with synthetic questions for general medical, biomedical research, medication, urgent-safety and non-medical categories.
4. Verify source links open the matching PubMed/WHO/MedlinePlus records and verify that offline fallback is visibly distinguished from live AI generation.
5. Test empty retrieval, partial source failure, total provider failure, malformed model output, cancellation, rate limits and RAG-disabled behavior.
6. Complete manual responsive UI, keyboard/accessibility and UAT checks.
7. Verify the configured database mode: durable Supabase persistence when configured, or explicit in-memory limitations when not configured.
8. Record all results in `testing/TEST_EXECUTION_LOG.md`; do not mark expected-but-unrun cases PASS.

### Workstream B — P1 evidence quality

1. Create a fixed biomedical evaluation set with representative queries and team-reviewed relevant source IDs.
2. Measure retrieval precision/recall at selected K values and manually inspect false positives/false negatives.
3. Add first-class PMID/DOI/document/chunk provenance to the assistant source model.
4. Design and implement claim-to-source/passage attribution for important answer claims.
5. Add structured study-field extraction only where source text supports the fields; preserve unknowns.
6. Create conflict/contradiction test scenarios and review whether generated explanations accurately describe differences.
7. Document retrieval timestamps and freshness limitations consistently.

### Workstream C — Traceability and documentation

1. Create/update `docs/REQUIREMENTS_TRACEABILITY.md` to map each feature ID to source files, API/UI modules, test IDs, owner and verification status.
2. Keep `features/FEATURE_REQUIREMENTS.md` and this gap analysis synchronized as implementation changes.
3. Ensure README, SRS baseline, architecture diagrams and CP2 plan describe the actual architecture and approved scope.
4. Separate code-complete, test-passed, deployed-verified and user-accepted states in future progress reports.

### Workstream D — Defer feature expansion

Do not begin P3 features. P2 features already represented in code should be verified rather than rebuilt. Only add new optional capabilities after P0 acceptance and the P1 evidence-quality priorities are reviewed with the team/faculty guide.

## 9. Recommended implementation status snapshot

| Priority | Code coverage snapshot | Main remaining concern |
|---|---|---|
| P0 | Core capabilities largely implemented | End-to-end, runtime, safety, UI and UAT verification |
| P1 | Partially implemented | Claim-level provenance, benchmarked retrieval and richer study comparison |
| P2 | Several features already implemented | Confirm configuration, correctness and acceptance |
| P3 | Deferred / not evidenced | Keep out of current delivery scope |

## 10. Source files and project records reviewed

### Product and architecture
- `README.md`
- `PROJECT_SPEC.md`
- `BACKEND.md`
- `docs/CP2_IMPLEMENTATION_PLAN.md`
- `docs/CP2_UI_FEATURE_PLAN.md`
- `package.json`

### Assistant, retrieval and RAG
- `src/routes/index.tsx`
- `src/routes/assistant.tsx`
- `src/routes/evidence.tsx`
- `src/lib/assistant-core.server.ts`
- `src/lib/assistant.functions.ts`
- `src/routes/api/chat/stream.ts`
- `src/routes/api/evidence/search.ts`
- `src/lib/query-router.server.ts`
- `src/lib/pubmed.server.ts`
- `src/lib/trusted-sources.server.ts`
- `src/lib/ai/providers.server.ts`
- `src/lib/rag/index.server.ts`
- `src/lib/rag/embeddings.server.ts`
- `src/lib/rag/chunking.ts`
- `src/lib/rag/pipeline.ts`
- `src/lib/rag/supabase.server.ts`

### UI and supporting modules
- `src/components/AnswerPanel.tsx`
- `src/components/SourceCard.tsx`
- `src/components/EvidenceComparison.tsx`
- `src/components/ResearchReport.tsx`
- `src/components/SafetyNotice.tsx`
- `src/components/ResearchHistory.tsx`
- `src/routes/documents.tsx`
- `src/routes/history.tsx`
- `src/routes/account.tsx`
- `src/routes/admin.tsx`
- `src/lib/citations.ts`
- `src/routes/api/health.ts`

### Verification records
- `testing/README.md`
- `testing/TEST_CASES.md`
- `testing/TEST_EXECUTION_LOG.md`

---

**Overall conclusion:** The project does not need a broad new feature-development phase before it is demonstrable. The repository already contains most of the core workflow and several optional modules. The next engineering phase should focus on closing P0 verification gates, then strengthening evidence provenance and retrieval evaluation under P1. Keep P3 capabilities deferred.

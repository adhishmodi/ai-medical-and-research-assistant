# CP2 UI Feature Plan — AI Medical and Research Assistant

**Status:** Planning baseline — no feature implementation authorized by this document alone  
**Primary UI generation source:** Google AI Studio  
**Repository:** `adhishmodi/ai-medical-and-research-assistant`  
**Related references:** [CP1 SRS baseline](CP1_SRS_BASELINE.md), [CP2 implementation plan](CP2_IMPLEMENTATION_PLAN.md), [Testing workspace](../testing/README.md)

## 1. Purpose

This document defines the approved planning baseline for the CP2 user interface. It is intended to be supplied to Google AI Studio as the primary product and UI specification before it generates or edits frontend code.

The immediate project phase is **UI planning and UI implementation first**. Backend feature expansion, database changes, AI pipeline changes and API implementation are deferred until the major UI structure and user experience have been reviewed.

This is a feature and design plan, not permission to change the backend or rewrite the application architecture.

## 2. Product purpose and boundaries

The application is a web-based educational medical and research assistant. It helps users ask medical or biomedical research questions, explore relevant information, inspect research evidence and verify available source references.

The system uses conversational interaction, semantic information retrieval and Retrieval-Augmented Generation (RAG) as described in the CP1 SRS.

**Medical safety boundary:** the product is not a clinical decision system. The UI must not present the assistant as a doctor, provide autonomous diagnosis, prescribe medication or make definitive clinical decisions. Important medical information must be presented with appropriate educational-use and verification messaging.

## 3. Intended user groups

The CP1 SRS identifies these user groups:

- Medical students — understand medical concepts and explore study material.
- Researchers — explore literature, research papers and source material.
- Healthcare professionals — use the application as a supporting information resource, not a substitute for clinical judgment.
- Academicians — explore research and support academic activities.
- Administrator — manage users and monitor appropriate application functions.

The UI should be understandable to all these groups without assuming specialist technical knowledge.

## 4. Feature priorities

Priorities below are for planning and UI coverage. They do not assert that the related backend services already exist.

### P0 — Core assistant experience

1. Clear home/dashboard entry point into the assistant.
2. Natural-language question composer.
3. Chat conversation layout with user and assistant messages.
4. Follow-up questions within the current conversation.
5. Assistant response presentation with readable headings, paragraphs and lists.
6. Research evidence area associated with an answer.
7. Source and citation cards with title, source/publisher, available date/metadata and an external source link.
8. Loading, empty, error, retry and no-evidence states.
9. Visible educational-use and medical safety messaging.
10. Responsive layout for desktop, tablet and mobile.

### P1 — SRS-listed supporting screens

1. Registration screen.
2. Login screen.
3. User dashboard.
4. Conversation history screen or panel.
5. Document upload interface.
6. Document analysis interface.
7. Administrator dashboard for user management and application monitoring.

These screens should be designed consistently with the product. Their final activation and integration depend on confirming the approved CP2 scope, existing backend capabilities, authentication and data contracts. Do not simulate successful uploads, account creation, saved history or admin operations as if they were real services.

### P2 — Deferred enhancements

Do not add new product capabilities merely because they are common in AI applications. Voice, multilingual interaction, advanced personalization, team collaboration, notifications and other enhancements remain deferred unless the team and faculty guide explicitly approve them.

## 5. Information architecture and navigation

Proposed primary navigation:

- **Home / Dashboard** — brief product introduction and a clear way to start a research question.
- **AI Assistant** — primary chat workspace.
- **Research History** — previous conversations, when persistence is available.
- **Document Analysis** — upload and analyze research documents, when supported.
- **Account** — profile and authentication-related screens, when supported.
- **Admin** — separate, role-protected area; never expose admin navigation or data to ordinary users.

The navigation must adapt to screen size. On small screens, use a compact menu or navigation drawer without hiding the primary action.

## 6. Screen-by-screen requirements

### 6.1 Home / User Dashboard

- Explain the assistant's educational and research purpose in concise language.
- Provide a prominent question entry point or action to open the assistant.
- Present a small set of example prompts covering medical education and research discovery.
- Provide navigation to the main product areas.
- Avoid fabricated usage statistics, activity metrics or claims of medical accuracy.
- If recent conversations are unavailable, show a clear empty state rather than sample data that looks real.

### 6.2 AI Chat Interface

- Display conversation messages in a clear, readable sequence.
- Provide a multiline question composer with send action.
- Support Enter/Shift+Enter behavior with an accessible alternative send button.
- Prevent accidental duplicate submission while a request is pending.
- Show a visible loading/working state.
- Support long answers, scrolling and readable formatting.
- Make follow-up questions easy to submit in the same conversation.
- Provide retry and error states without losing the user's typed question.
- Clearly distinguish user messages, assistant responses and system notices.
- Do not expose API keys, provider secrets, internal prompts or raw stack traces.

### 6.3 AI-Generated Response

- Organize long responses using headings, paragraphs, lists and emphasis where appropriate.
- Keep medical safety/educational-use messaging visible but unobtrusive.
- Make uncertainty and limitations readable when the response contains them.
- Avoid presenting unsupported output as verified fact.
- Provide a clear visual separation between the generated explanation and supporting evidence.
- Do not display fake confidence scores or clinical recommendations.

### 6.4 Research Evidence

- Present evidence related to the current answer.
- Each evidence item should support a title, source/publisher and available metadata.
- Differentiate research literature from general health-information sources when the data supports that distinction.
- Include loading, no-results, partial-results and retrieval-error states.
- Do not invent paper titles, authors, dates, abstracts, relevance percentages or evidence quality labels.
- Evidence cards must work with incomplete metadata.

### 6.5 Source and Citation Interface

- Show source references in a dedicated, scannable area.
- Make source titles and external links easy to identify.
- Display only metadata actually supplied by the backend.
- Ensure each citation opens its corresponding source, not a generic search page.
- Handle missing or unavailable URLs clearly.
- Do not fabricate citations or imply that an unverified model-generated URL is a retrieved source.

### 6.6 Conversation History

- Provide a list of prior conversations when history persistence is available.
- Include a useful title/preview and available date.
- Support opening a conversation.
- Include empty, loading and error states.
- Any delete/rename action must be shown only if the backend supports it and must have an appropriate confirmation interaction.
- Do not show invented history as actual user data.

### 6.7 Document Upload Interface

- Design a clear upload area with supported file types and size limits supplied by the backend/configuration.
- Include browse/select and drag-and-drop affordances where appropriate.
- Show selected filename, file size and upload progress only when real values are available.
- Include invalid file, unsupported type, oversized file, upload failure and retry states.
- Do not claim that a file has been uploaded or stored when the UI is operating with mock data.

### 6.8 Document Analysis Interface

- Provide a document summary/analysis presentation area.
- Separate document metadata, summary and any extracted research information.
- Preserve source/document context where available.
- Include processing, completed, failed and unsupported-document states.
- Never invent analysis results for a file that has not actually been processed.

### 6.9 Registration and Login

- Provide clean, accessible forms with field labels and validation feedback.
- Include password visibility control where appropriate.
- Show pending, success and failure states only when connected to actual authentication.
- Do not store credentials in frontend state beyond the immediate form submission.
- Do not implement a fake authentication flow.

### 6.10 Administrator Dashboard

- Keep the admin area visually and structurally separate from ordinary user pages.
- Plan for user management and appropriate application monitoring, as described by the SRS.
- Use placeholder/skeleton states only when explicitly labeled as design placeholders.
- Do not expose real user information or admin actions without verified authorization and backend support.

## 7. Shared design system and interaction rules

- Use one consistent typography scale, spacing system, border radius, icon style and color palette.
- Maintain clear hierarchy and strong text/background contrast.
- Prefer calm, professional visual language suitable for medical education and research.
- Use reusable components for buttons, inputs, cards, dialogs, navigation, message bubbles, evidence items, citation links, alerts, skeletons and empty states.
- Use consistent button labels and predictable interactions.
- Provide visible keyboard focus and accessible names for icon-only controls.
- Use semantic page landmarks and headings in a logical order.
- Respect reduced-motion preferences.
- Avoid excessive animation, decorative clutter and oversized dashboard metrics.
- Support responsive desktop, tablet and mobile layouts.
- Ensure long research titles, URLs and assistant responses do not break the layout.

## 8. Required UI states

Every relevant screen/component must account for:

- Initial/empty state.
- Loading or processing state.
- Successful state.
- No-results state.
- Validation state.
- Recoverable error state with retry where appropriate.
- Unavailable-service state.
- Disabled/pending action state.
- Responsive narrow-screen state.

Use realistic but clearly marked sample content for visual design only. Label mock data in development previews and never present it as a real user record or verified research result.

## 9. Frontend architecture constraints for Google AI Studio

The existing repository is the source of truth. Its current package manifest identifies React 19, TypeScript, TanStack Start, TanStack Router, Vite, Nitro, Tailwind CSS v4, Radix UI components and Lucide icons.

Google AI Studio must:

1. Import and work with the existing GitHub repository; do not create a replacement project or a new repository.
2. Preserve React, TypeScript, TanStack Start/Router, Vite, Nitro and the existing build/runtime configuration.
3. Inspect existing routes, layouts, components, styles and shared UI primitives before proposing changes.
4. Reuse existing components and dependencies where practical; do not add dependencies without a stated need.
5. Keep the work frontend-focused during this phase.
6. Not rewrite server functions, API routes, provider integrations, retrieval, RAG, database schemas or migrations.
7. Not add a second backend, duplicate database, mock authentication service or fake persistence.
8. Not hardcode API keys, service-role keys or other secrets.
9. Keep API integration behind clear typed interfaces; use explicitly labeled mock fixtures only for UI previews when no real endpoint is ready.
10. Avoid deleting existing functionality or replacing large parts of the project without first describing the proposed change.
11. Keep the application buildable and compatible with GitHub Actions and Vercel.
12. Summarize changed files and explain any dependency or architecture change before proceeding with it.

If the AI Studio preview cannot run the existing TanStack Start setup, use AI Studio to generate/review frontend components and synchronize them through GitHub. Do not convert the project to a different framework just to make the preview work.

## 10. UI acceptance checklist

The UI phase is ready for review when:

- [ ] All agreed screens are represented in the navigation and page structure.
- [ ] Core chat flow is visually complete from question entry to answer and source inspection.
- [ ] Evidence and citations are visually distinct from generated answer text.
- [ ] Empty, loading, error, retry and no-evidence states are designed.
- [ ] Follow-up question interaction is represented.
- [ ] Responsive layouts are reviewed at mobile, tablet and desktop widths.
- [ ] Keyboard navigation, focus states, labels and contrast are reviewed.
- [ ] Medical safety messaging is present and unambiguous.
- [ ] Mock data is visibly distinguished from real service data.
- [ ] No backend, authentication, upload or persistence capability is falsely represented as operational.
- [ ] Existing framework, routes and build configuration are preserved.
- [ ] GitHub Actions checks pass after the UI changes are proposed/merged.

## 11. UI-first delivery sequence

1. Review this blueprint with the team and faculty guide; approve or mark deferred items.
2. Import the existing repository into Google AI Studio.
3. Ask AI Studio to inspect the repository and report its current UI structure before editing.
4. Generate the shared visual system, application shell and responsive navigation.
5. Generate the core dashboard and chat experience.
6. Generate answer, evidence and citation components with all required states.
7. Generate history, document, authentication and admin screen designs as approved, without faking backend behavior.
8. Review each generated change through GitHub and cloud CI/preview.
9. Complete UI acceptance review and record findings in the testing folder.
10. Only after the major UI is approved, plan backend contracts and integration work.

## 12. Source alignment and scope notes

This plan is based on the CP1 SRS sections describing system scope, intended users, major functional modules, UI design screens and prototype screens. In particular, the SRS lists the registration screen, login screen, user dashboard, AI chat interface, document upload interface, document analysis interface, conversation history and administrator dashboard. It also describes conversational assistance, query processing, semantic retrieval, RAG, AI response generation, research evidence, source/citation support, conversation context, user interface and error handling.

The CP2 syllabus (2CEIT605, effective AY 2024–25) requires continuation of the proposed project under faculty guidance, implementation of designed modules, rigorous testing, test suites, system integration testing, user acceptance testing, edge-case testing, proper testing documentation and version-controlled source-code submission.

**Scope caution:** the presence of a screen in the CP1 SRS does not prove its backend is implemented or that every screen must be activated in CP2. Confirm feature scope with the team and faculty guide. This plan distinguishes UI design coverage from backend readiness.


---

## 13. Expanded CP2 Functional Implementation Requirements

This section extends the existing UI plan with the agreed CP2 feature requirements. It does not authorize an architectural rewrite or imply that a required backend capability already exists. Before implementation, inspect the repository and classify each requirement as **already supported**, **partially supported**, or **not implemented**.

### 13.1 Core conversational assistant

- Implement a complete question-to-answer workflow using the existing backend/API contracts.
- Support progressive/streamed responses where the current model provider and server architecture allow it.
- Provide clear pending, streaming, completed, cancelled, failed and retry states.
- Prevent duplicate submissions while a request is in progress.
- Preserve the user's unsent question after recoverable errors.
- Support follow-up questions and preserve conversation context using the existing conversation mechanism.
- Provide an accessible stop-generation action when streaming/cancellation is supported.
- Render long answers safely and consistently, including headings, lists, tables and code only where appropriate.
- Never expose provider secrets, internal prompts, raw stack traces or sensitive server details.

### 13.2 Research evidence explorer

- Present evidence associated with the current answer in a dedicated area.
- Display only metadata actually returned by the backend/source: title, authors, publisher/source, publication date, abstract/snippet, DOI, URL and other available fields.
- Distinguish research literature from general health-information sources when the source metadata permits it.
- Support sorting/filtering only for fields actually available, such as source type, date or relevance.
- Allow users to inspect an evidence item's available details and open its corresponding original source.
- Handle missing metadata, unavailable links, duplicate records, no results, partial results and retrieval errors.
- Do not fabricate papers, authors, publication dates, abstracts, relevance scores or evidence-quality labels.

### 13.3 Citation-grounded answers and source traceability

- Keep generated explanations visually distinct from retrieved evidence and citations.
- Where the backend provides source/chunk associations, associate relevant answer claims or passages with those sources.
- Ensure each source link opens the corresponding source, not a generic search page.
- Preserve traceability from retrieved chunks to their originating document or publication where identifiers exist.
- Provide copyable citation formatting only from available bibliographic metadata; do not invent missing fields.
- Clearly indicate when a source URL or citation metadata is unavailable.
- Do not claim that every generated statement is verified or fully supported unless the implementation can establish that.

### 13.4 Document intelligence

- Support the file formats, size limits and processing capabilities confirmed by the existing backend/configuration.
- Provide upload selection and drag-and-drop where supported, with filename, size, progress and validation feedback based on real values.
- Implement or integrate actual document extraction before presenting a document as processed.
- Provide document metadata and an analysis area for summaries and extracted research information returned by the backend.
- Support document-based questions only when the document content is actually available to the retrieval/answering pipeline.
- Show queued/processing/completed/failed/unsupported states and allow retry where safe.
- Preserve document/source context in displayed results.
- Never show a fabricated summary, extracted passage or successful upload state.

### 13.5 Conversation management

When persistence and APIs support it:

- List previous conversations with available title/preview and date metadata.
- Search conversations using supported server-side or client-side fields.
- Open a previous conversation and continue its context.
- Support rename and delete only when the backend supports those operations.
- Confirm destructive actions and handle failures without falsely removing records.
- Provide loading, empty, no-match and error states.
- Never show sample conversations as real user history.

### 13.6 Authentication and authorization

- Implement registration and login only through the existing or explicitly approved authentication service.
- Use server-verified authentication state; do not rely on frontend-only role checks.
- Enforce role-based access control for administrator routes and operations on the server/API.
- Keep admin navigation and data inaccessible to ordinary users.
- Provide validation, pending, success, expired-session and failure states based on actual authentication responses.
- Do not create fake authentication, hardcode credentials or store passwords in application state or logs.
- Review session handling and access control before exposing user-specific conversations or documents.

### 13.7 Administrator dashboard and monitoring

Subject to existing data, authorization and approved scope:

- Provide user-management views and actions only when corresponding protected APIs exist.
- Present operational/usage metrics only when calculated from real, authorized data.
- Show service status, processing failures or system events only when reliable monitoring data is available.
- Apply pagination/filtering where required for larger datasets.
- Avoid exposing passwords, tokens, private medical questions or unnecessary personal information.
- Label unavailable or not-yet-integrated panels as placeholders in development; do not present fabricated metrics as live data.

## 14. RAG and Retrieval Quality Improvements

Improve the existing RAG implementation incrementally. First inspect its current chunking, embedding, vector-store, retrieval, reranking (if any), context assembly and citation flow. Preserve working behavior and existing data unless a migration is justified and approved.

Evaluate and implement where compatible with the current architecture:

1. **Configurable top-K retrieval:** make the number of retrieved chunks configurable through an appropriate backend configuration, not arbitrary frontend controls.
2. **Similarity threshold:** support a configurable relevance threshold if the current vector store exposes compatible scores; document score semantics and avoid misleading percentages.
3. **Hybrid retrieval:** assess combining semantic and keyword retrieval where it improves recall and the existing stack supports it.
4. **Metadata filtering:** use available metadata such as source/document identifiers and publication fields when relevant.
5. **Deduplication:** avoid returning repeated or substantially overlapping chunks where practical.
6. **Context preparation:** control context size, ordering and redundancy while preserving relevant source identifiers.
7. **Source traceability:** retain document/source/chunk identifiers through retrieval and generation so evidence can be inspected.
8. **Failure behavior:** distinguish no relevant evidence, retrieval unavailable and generation failure; do not silently imply that unsupported answers are evidence-grounded.
9. **Evaluation:** build a representative set of medical/biomedical research queries and assess retrieval relevance, source correctness and answer grounding.
10. **Regression protection:** compare changes against the current retrieval behavior before changing defaults or re-indexing data.

Do not increase top-K blindly. Do not invent similarity scores, relevance percentages or evidence-quality ratings. Record the retrieval configuration used for evaluation and explain any limitations.

## 15. Testing and Quality Assurance — Mandatory CP2 Milestone

Testing is a required delivery phase, not an optional final polish task. Maintain repeatable test cases and record test case ID, feature, preconditions, input, expected result, actual result, status and notes/evidence.

Required test categories:

- Unit tests for core frontend and backend logic.
- API and contract tests for request/response behavior.
- Chat submission, streaming, cancellation and retry tests where supported.
- Follow-up and conversation-context tests.
- RAG retrieval relevance, deduplication and no-evidence tests.
- Citation/source URL and metadata traceability tests.
- Document type/size validation, extraction and processing failure tests.
- Authentication, session and role-authorization tests.
- Conversation persistence and management tests.
- Integration tests across frontend, API, model provider, retrieval and database.
- End-to-end tests for the principal user journeys.
- Responsive UI, keyboard navigation, focus and accessibility checks.
- Edge cases including empty input, malformed input, long responses, missing metadata, unavailable services, timeouts and network interruption.
- Build, lint, type-check and deployment-preview checks compatible with the existing repository.

Perform user acceptance testing against the agreed SRS/CP2 scope. Record known defects and limitations; do not mark untested features complete.

## 16. Updated Delivery Milestones and Priority

### Milestone 0 — Repository and scope audit
- Inspect routes, components, API endpoints, database schema, authentication, RAG pipeline, document processing, tests and deployment configuration.
- Map each requirement in this plan and the SRS to existing implementation status.
- Identify dependencies, risks and missing contracts before editing.

### Milestone 1 — Core assistant experience
- Complete responsive dashboard and chat experience.
- Follow-up/context behavior.
- Streaming and cancellation where supported.
- Structured answer presentation and safety messaging.
- Evidence and citation/source interface.
- Full loading, empty, error, retry and no-evidence states.

### Milestone 2 — Research capabilities
- Evidence inspection, sorting/filtering using available metadata.
- Source traceability and citation correctness.
- Document upload, extraction, analysis and document-based questions where supported.
- RAG quality improvements and retrieval evaluation.

### Milestone 3 — User and administration workflows
- Authentication and server-enforced authorization.
- Conversation history, search and management.
- Protected administrator screens and real monitoring data where approved and supported.

### Milestone 4 — Verification and submission readiness
- Unit, API, retrieval, integration, end-to-end and user acceptance testing.
- Accessibility, responsive and edge-case review.
- Resolve regressions and document outstanding limitations.
- Verify GitHub Actions and Vercel build/preview compatibility.
- Update project documentation and test reports.

Priority order: **correctness, medical safety, evidence/source traceability, reliable core workflows, test coverage, then visual polish and optional enhancements.**

## 17. Explicitly Deferred Features

Unless separately approved by the team and faculty guide, do not add voice interaction, autonomous diagnosis, prescription/treatment recommendations, multilingual interaction, team collaboration, notifications, advanced personalization or unrelated AI features as part of this plan.

The product remains an educational medical and research assistant, not a clinical decision system.

## 18. Definition of Done

A feature is complete only when:

- Its scope and SRS mapping are documented.
- Its actual backend/API dependency has been verified.
- It works with real services/data, or is explicitly marked as a non-production UI preview.
- Loading, empty, validation, failure and recovery states are handled as applicable.
- Authorization and medical-safety requirements are respected.
- Relevant automated/manual tests have passed and results are recorded.
- Existing functionality has not regressed.
- Documentation and environment-variable requirements are updated.
- The feature builds and is compatible with the existing deployment configuration.

Gemini and other implementation tools must report unsupported dependencies and proposed architecture/database changes before making them. This plan does not authorize a second backend, duplicate database, unapproved schema migration or framework replacement.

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

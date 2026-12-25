# Feature Requirements and Priority Roadmap

**Project:** AI Medical and Research Assistant  
**Status:** Proposed requirements derived from the completed feasibility study  
**Branch:** `main`  
**Source of truth:** `research/feasibility-study/`

---

## 1. Purpose

This document converts the comparative analysis, eight system evaluations, four feasibility assessments and final conclusion into a prioritized feature scope for the capstone project.

The priorities describe implementation order and project importance, not current completion status. A feature listed here must not be treated as implemented or verified until it is mapped to code and supported by test evidence.

The recommended direction is a focused educational and biomedical research assistant—not a broad clinical platform. The project must not claim diagnostic accuracy, treatment capability, clinical validation or production readiness.

## 2. Priority definitions

| Priority | Meaning | Delivery expectation |
|---|---|---|
| **P0 – Essential** | Required for the controlled academic prototype and its core user journey. | Must be implemented or confirmed, integrated and tested before the prototype is considered complete. |
| **P1 – Important** | Material improvements to research quality, traceability, reliability or acceptance. | Prioritize after the P0 workflow is stable; complete where time and resources permit. |
| **P2 – Optional** | Useful extensions that are not necessary to demonstrate the core project objective. | Implement only if approved scope, time and budget allow. |
| **P3 – Future** | Larger-scale, specialist or production-oriented capabilities requiring separate validation, governance or resources. | Outside the current capstone commitment; requires a separate feasibility decision. |

## 3. P0 – Essential features

These define the minimum coherent and demonstrable project.

### P0.1 Natural-language research question input
- Allow users to submit a medical or biomedical research question in natural language.
- Validate and normalize input before processing.
- Handle empty, malformed and excessively long input with clear feedback.

### P0.2 Query classification and routing
- Route supported queries to the appropriate workflow, including general medical information, biomedical research, medication-related questions, urgent-safety queries and non-medical queries.
- Apply safety-oriented handling to urgent and medication-related requests.
- Provide predictable behavior when a query cannot be confidently classified.

### P0.3 Biomedical and trusted-source retrieval
- Retrieve relevant biomedical publication records and abstracts from PubMed/NCBI using the configured public interface.
- Retrieve relevant trusted health information from WHO and MedlinePlus where appropriate.
- Preserve available publication/source metadata and original source URLs.
- Handle no-result responses, incomplete metadata, timeouts, upstream failures and rate limits.
- Clearly distinguish bibliographic/abstract retrieval from unrestricted full-text access.

### P0.4 Evidence-grounded AI response generation
- Generate structured answers using retrieved evidence as context.
- Keep model-generated explanation distinguishable from retrieved source information.
- Communicate uncertainty, evidence gaps and limitations rather than presenting unsupported certainty.
- Validate the response structure before displaying it.
- Retain the configured offline/curated fallback behavior and never represent fallback content as a live AI-generated response.

### P0.5 Source and reference presentation
- Display the sources used for an answer in a readable, inspectable format.
- Show available titles, publication/source details, identifiers and links.
- Ensure displayed links come from retrieved or curated source records rather than unverified model-generated URLs.
- Make clear that a response-level source list does not prove that every sentence has been independently verified against a cited passage.

### P0.6 Optional RAG path remains safely operable
- Support the existing optional Supabase PostgreSQL/pgvector retrieval path when configured and required by the approved demonstration.
- Preserve source metadata alongside indexed chunks.
- Validate embedding dimensions and handle embedding/database failures gracefully.
- Allow the core assistant to continue through its non-RAG retrieval path when optional RAG is unavailable.
- Do not make persistent RAG a blocker if the approved prototype can demonstrate its core workflow without it.

### P0.7 Medical safety and educational-use boundary
- Display a clear notice that the application is for educational and research assistance only.
- Do not diagnose, prescribe, recommend starting/stopping/changing prescription medication or present the system as a substitute for professional care.
- Direct potentially urgent situations toward appropriate professional or emergency care.
- Do not use real patient records or identifiable health information in testing or demonstrations.
- Keep safety behavior active even when retrieval is empty or an AI provider is unavailable.

### P0.8 Core end-to-end workflow
- Verify the complete journey: question entry → validation/routing → source retrieval → optional RAG context → AI response → structured validation → source presentation.
- Verify loading, empty-result, error, retry and fallback states.
- Test representative medical, research, medication, urgent-safety and non-medical queries using synthetic/non-sensitive inputs.
- Record reproducible execution evidence for the main user journey.

### P0.9 Minimum operational and release checks
- Keep provider credentials and privileged database secrets server-side.
- Verify the deployed home route and health endpoint with authorized runtime access.
- Run the repository's lint, automated tests and production build/type-check gates.
- Document known limitations and provide a clean-checkout setup/handover procedure.
- Do not equate passing unit tests or a successful deployment build with full system acceptance.

## 4. P1 – Important improvements

Prioritize these once the P0 workflow is stable. They directly address limitations and opportunities identified in the comparative analysis and feasibility assessment.

### P1.1 Retrieval relevance and query refinement
- Improve query expansion and biomedical search-term handling.
- Evaluate retrieval against a fixed, representative set of biomedical questions.
- Measure relevance using suitable retrieval metrics such as Precision@K, Recall@K and ranking measures.
- Review zero-result and tangential-result behavior.
- Do not infer or claim a competitor's internal ranking algorithm from visible result ordering.

### P1.2 Stronger source provenance and claim-to-source mapping
- Preserve stable identifiers such as PMID and DOI whenever available.
- Retain the exact retrieved passage and its document/chunk identifier.
- Where feasible, associate important answer claims with the supporting source or passage.
- Provide a way to inspect the evidence behind important claims.
- Manually verify a representative sample of claims against the original publications.
- Label unverified references and claims honestly; do not claim complete citation verification until demonstrated.

### P1.3 Structured study comparison
Where retrieved source material supports the fields, present studies in a consistent comparison structure:
- Study design/type.
- Population and sample size.
- Intervention or exposure.
- Comparator/control.
- Outcomes and reported findings/effect estimates.
- Publication year.
- Study limitations and relevant caveats.

Do not invent missing study details. Mark unavailable fields as not reported or not available in the retrieved material.

### P1.4 Contradictory evidence and uncertainty handling
- Identify when retrieved studies report different or conflicting outcomes.
- Explain relevant differences in population, intervention, comparator, outcome, study design or follow-up when the sources support that explanation.
- Avoid reducing heterogeneous findings to an unqualified single conclusion.
- Communicate when evidence is weak, incomplete or not directly comparable.

### P1.5 Publication freshness and evidence context
- Display publication dates where available.
- Make the date and source of retrieved information visible.
- Avoid implying that the newest publication is automatically the most reliable.
- Make limitations caused by unavailable or inaccessible full text clear.

### P1.6 Integration, security and acceptance verification
- Complete end-to-end integration tests for the approved core workflow.
- Verify live-provider behavior, provider outages, timeouts and rate limits.
- Verify configured Supabase persistence/RAG behavior where used.
- Test authorization, user ownership and cross-user access denial for any enabled account or document functionality.
- Verify secret handling, database policies and relevant data-retention behavior.
- Complete responsive UI, keyboard navigation and accessibility checks.
- Conduct and record user-acceptance testing with representative academic users.
- Retest critical defects and preserve execution evidence.

### P1.7 Documentation and requirement traceability
- Keep the SRS, architecture diagrams, README and implementation documentation consistent with the actual TanStack Start/server-function architecture.
- Maintain requirement-to-code-to-test traceability.
- Distinguish implemented, partially implemented, deferred and unverified functionality.
- Record approved scope changes and known limitations.

## 5. P2 – Optional features

These may improve convenience or research depth but are not required for the essential prototype.

### P2.1 Research report export
- Export an answer and its available references as a structured Markdown or PDF report.
- Include retrieval date, source metadata and limitations.
- Preserve links and identifiers in the exported report.

### P2.2 Research history and saved work
- Allow users to revisit previous research questions and responses if the account/persistence scope is approved.
- Provide clear controls for managing saved research.
- Enforce ownership and access controls before enabling persistent user data.

### P2.3 Document upload and question answering
- Allow users to provide permitted research documents for extraction and question answering.
- Preserve document identity and page/passage provenance.
- Validate file type, size and content; handle malformed or unsupported files safely.
- Respect copyright, publisher terms and document access rights.
- Keep this separate from claims of unrestricted full-text database access.

### P2.4 More advanced search controls
- Add useful filters such as publication year, article/study type and source where the underlying API supports them.
- Support sorting and query refinement with transparent behavior.
- Explain when a filter is unavailable for a particular source.

### P2.5 Expanded evidence visualizations
- Present study comparisons or extracted quantitative findings in tables and simple charts where source data supports them.
- Clearly label units, study populations and source references.
- Avoid pooling or calculating clinical estimates without an appropriate, validated method.

### P2.6 Additional provider options
- Retain the provider abstraction and add or refine alternative AI providers only when needed.
- Test structured-output compatibility, failure handling and safety behavior for each enabled provider.
- Monitor usage and costs before enabling additional providers by default.

## 6. P3 – Future enhancements

These are outside the current capstone's essential scope and require separate technical, economic, operational, privacy and safety assessment.

### P3.1 Broad full-text biomedical corpus
- Controlled ingestion of a larger permitted research corpus.
- Background indexing, deduplication, metadata normalization and update scheduling.
- Licensing, copyright, source terms, storage and takedown procedures.
- Corpus coverage and retrieval-quality evaluation.

### P3.2 Advanced multi-agent research workflows
- Specialized research agents for search planning, screening, extraction, synthesis and review.
- Human approval for consequential workflow steps.
- Reproducible task logs and agent-output evaluation.
- Additional orchestration, cost and reliability controls.

### P3.3 Voice interaction
- Speech input and/or spoken responses.
- Accessibility, transcription accuracy, privacy and consent review.
- Explicit safeguards against voice interaction being mistaken for clinical consultation.

### P3.4 Medical image and imaging-file interpretation
- Image or medical-imaging file analysis.
- Dataset governance, model validation, specialist review and high-compute requirements.
- Not to be treated as a diagnostic capability without separate clinical validation and regulatory review.

### P3.5 Personal health-record management
- Longitudinal personal health records, laboratory/imaging report organization and health timelines.
- Strong identity, consent, access, encryption, retention and deletion controls.
- Separate privacy and security assessment before handling real health information.

### P3.6 Clinical documentation and EHR integration
- Clinical note generation, transcription, workflow automation or EHR connectivity.
- Interoperability, clinician review, auditability, privacy, contractual and regulatory requirements.
- Not part of the current research-assistance core.

### P3.7 Predictive or clinical decision-support functions
- Risk prediction, diagnosis support, treatment recommendations or patient-specific decision support.
- Requires a separate clinical evidence base, specialist oversight, prospective validation and regulatory assessment.
- Explicitly excluded from the current educational prototype.

### P3.8 Production-scale multi-user service
- Production-grade availability, monitoring, backups, incident response, support ownership and scalability.
- Formal privacy/security review and compliance work appropriate to the intended jurisdiction and data.
- A separately approved operating budget and maintenance plan.

## 7. Cross-cutting acceptance principles

Every implemented feature must follow these principles:

1. **Evidence before claims:** distinguish observed behavior, documented design, assumptions and unverified capabilities.
2. **Source integrity:** never invent publications, identifiers, links, quotations or study details.
3. **Medical safety:** keep the educational-use boundary and urgent/medication safeguards active throughout the workflow.
4. **Privacy by scope:** use synthetic/non-sensitive test data; do not collect health information that the approved prototype does not need.
5. **Graceful degradation:** handle unavailable AI providers, retrieval sources, embeddings and database services without misleading users.
6. **Testable requirements:** define observable acceptance criteria and retain test evidence for each delivered feature.
7. **No unsupported superiority claims:** competitor evaluations are not a statistically representative benchmark and do not establish that this project is more accurate or clinically safer.

## 8. Recommended implementation sequence

1. Freeze and verify the P0 scope against the current repository and approved CP2 requirements.
2. Complete the P0 end-to-end workflow and safety/failure-path checks.
3. Close deployed-runtime, integration, security, accessibility and user-acceptance verification.
4. Implement P1 retrieval, provenance and structured evidence improvements in dependency order.
5. Consider P2 features only after P0 acceptance and P1 priorities are reviewed.
6. Keep P3 outside the current delivery commitment unless a separate feasibility and approval process is completed.

## 9. Source documents

This prioritization is derived from the following repository materials:

- [Feasibility study overview](../research/feasibility-study/README.md)
- [Study methodology](../research/feasibility-study/01-study-methodology.md)
- [Evaluation criteria](../research/feasibility-study/02-evaluation-criteria.md)
- [Comparative analysis](../research/feasibility-study/03-comparative-analysis.md)
- [Four-part feasibility assessment](../research/feasibility-study/04-feasibility-assessment.md)
- [Final conclusion and recommended scope](../research/feasibility-study/05-final-conclusion.md)
- Individual evaluations: Multi-Agent Medical Assistant, WellAlly Health, MIRA, OpenEvidence, Consensus, Elicit, PubMed and Medical Assistants AI under [systems/](../research/feasibility-study/systems/).

**Important interpretation:** The individual system reports contain a mixture of hands-on observations, existing-output inspection, public documentation and repository review. A feature described by a competitor is not automatically a requirement for this project, and a capability marked not tested or not verified is not proof that the competitor lacks it. The P0 scope follows the feasibility study's explicit recommendation to stabilize and verify the focused academic workflow before expanding into secondary modules.

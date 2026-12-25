# 5. Final Conclusion

## 5.1 Summary of findings

This feasibility study evaluated eight existing systems relevant to medical information, biomedical literature retrieval, research assistance and healthcare workflows. It combined desk research and source-code/documentation review with hands-on evaluation where access allowed. The systems were not all direct competitors, and the evidence available for each system differed.

The principal findings are:

- **Consensus** provided the clearest hands-on evidence of a research-oriented question-answering and evidence-comparison workflow in the tests performed. It returned relevant papers for the tested query, presented findings from multiple papers, explained differences between study outcomes and associated citations with individual findings. These observations are limited to the small set of test scenarios; citation presence was not a full audit of claim-level correctness or clinical accuracy.
- **Elicit** demonstrated a structured literature-review workflow in an existing workspace that was inspected. The visible material described screening, full-text retrieval and evidence-table comparison, but no new prompts were submitted and the underlying cited records and evidence table could not all be independently inspected. Its findings are therefore recorded as existing output inspected, not as a reproduced functional test.
- **PubMed** provided the clearest structured biomedical bibliographic search and filtering capability in the hands-on evaluation. It returned publication records and metadata for a keyword-style query, while two exact long natural-language prompts returned no results. PubMed is a literature retrieval resource, not a generative multi-paper answer system in the tested interface.
- **OpenEvidence** is relevant to clinician-oriented medical question answering and citation-supported clinical information based on public product descriptions and external research. The team did not obtain authenticated access, so its product performance was not tested or ranked in this study.
- **Multi-Agent Medical Assistant** offers a useful technical reference for multi-agent orchestration, RAG, hybrid retrieval, reranking and document processing based on repository inspection. The code was not installed or executed, so runtime quality and reliability remain unverified.
- **MIRA** documents a broad research-agent platform and medical-AI research workflows, including imaging, radiomics and survival analysis. Its literature retrieval and citation quality were not functionally tested.
- **WellAlly Health** is primarily an AI-assisted personal health-record and health-management workflow, while **Medical Assistants AI** focuses on clinical documentation and healthcare workflows. Their documented capabilities are relevant to selected adjacent requirements but do not establish the core scholarly retrieval and evidence-synthesis workflow sought for this capstone.

The comparative study deliberately assigns no overall numerical winner. Evaluation methods, access levels and tested capabilities differ, and the available evidence is insufficient for a defensible common performance ranking or a conclusion about clinical accuracy.

The feasibility assessment found that the current project repository already contains the main web application, AI-provider integration, biomedical retrieval modules, optional Supabase/pgvector RAG support, source presentation and an automated testing baseline. It is therefore beyond an initial concept stage. However, automated test results and a successful deployment build do not by themselves prove complete end-to-end operation, live-provider behavior, database authorization, accessibility, security or user acceptance.

## 5.2 Existing-system gaps and project opportunity

The study identifies an opportunity to combine the most relevant parts of the reviewed systems into a focused academic medical and research assistant. The opportunity is not to claim that every existing product lacks a feature; rather, it is to define a coherent workflow that meets the project's stated requirements and can be verified within the team's scope.

The main project opportunities are:

1. **Conversational access to biomedical literature:** combine natural-language question input with query refinement and structured biomedical search, while retaining access to publication metadata and original source records.
2. **Evidence-grounded answers:** use retrieved abstracts and trusted health-information material as context for generated responses, and clearly distinguish retrieved evidence from model-generated explanation.
3. **Traceable citations and provenance:** preserve source identifiers and relevant retrieved passages. Improve the implementation from response-level source lists toward claim-to-source mapping, and avoid describing citations as verified unless the supporting publication and claim have been checked.
4. **Comparison across studies:** present study characteristics, findings, differences and limitations in a structured way rather than reducing heterogeneous evidence to a single unqualified conclusion.
5. **A focused and maintainable architecture:** use the existing modular frontend, server-side provider layer, biomedical retrieval adapters and optional RAG components instead of expanding into unrelated personal-health-record, clinical-scribing or broad autonomous-agent functions.
6. **Transparent limitations and safe use:** communicate when evidence is unavailable, partial, outdated or conflicting; preserve uncertainty; and keep the application within an educational and research-assistance boundary.

These are project design opportunities derived from the comparative findings and technical review. They are not claims that the current implementation has already completed claim-level citation verification, comprehensive full-text coverage, validated evidence grading or clinical safety testing.

## 5.3 Recommended project scope

The recommended scope is to stabilize and verify the core educational medical-research workflow before adding secondary features.

### Essential scope for the academic prototype (P0)

- Natural-language research question input and clear query handling.
- Retrieval from the configured biomedical and trusted health-information sources, including PubMed/NCBI, WHO and MedlinePlus.
- Transparent display of publication/source metadata and links where available.
- AI-generated responses grounded in retrieved context, with clear uncertainty and limitations.
- Optional RAG using the existing embedding and Supabase/pgvector pipeline where it is required for the approved demonstration.
- Safe handling of empty, weak, conflicting or unavailable evidence and external-service errors.
- Visible educational-use and medical-safety messaging; no representation as a diagnostic or treatment system.
- Verification of the main user journey from the interface through server processing, retrieval, AI generation and source presentation.
- Synthetic/non-sensitive data for testing and demonstration.

### Improvements to prioritize after the core workflow is stable

- Better query expansion and retrieval relevance evaluation using a fixed representative biomedical query set.
- Stronger source provenance and claim-to-source mapping, with manual checks of representative answer claims against original publications.
- More consistent structured comparison of study design, population, intervention/exposure, outcomes and limitations where the source material supports those fields.
- Improved handling of contradictory evidence, publication dates and evidence gaps.
- More complete integration, security, accessibility and user-acceptance tests.
- Clear documentation of the actual implementation architecture and any approved differences from the SRS.

### Optional or deferred scope (P1/P2)

Advanced multi-agent workflows, extensive full-text ingestion, medical image interpretation, voice interaction, personal health-record management, clinical documentation, EHR integrations, predictive functions and production-scale multi-user services should remain outside the essential prototype unless separately approved, resourced and tested. Full-text ingestion must also respect source access rights and licensing. Optional RAG should not be described as mandatory if the demonstration can operate without it.

This scope recommendation prioritizes a reliable and demonstrable core workflow over feature count.

## 5.4 Feasibility conclusion

| Feasibility dimension | Assessment | Conclusion and conditions |
|---|---|---|
| Technical | **Feasible with conditions** | The current stack and implemented modules support the defined academic prototype. Complete live integration, retrieval/citation verification, safety handling, database authorization and deployed-runtime checks remain necessary. |
| Economic | **Feasible with conditions** | The open-source stack, student development effort and public retrieval sources support a controlled prototype. AI usage, embeddings, database and hosting can create variable costs; actual usage and current provider/account pricing must be monitored. No reliable total INR budget is established by the reviewed records. |
| Operational | **Feasible with conditions** | The browser-based research workflow and team workstreams are defined. User acceptance, usability, accessibility, security and deployed-runtime verification must be completed before the application is treated as ready for demonstration or broader use. |
| Schedule | **Feasible with conditions** | The core implementation and automated test baseline are substantially established. The remaining work is estimated at 8.5–16 person-days including contingency, subject to runtime access, defect findings, team availability and reviewer schedules. This is not a committed calendar finish date. |

**Overall assessment: The AI Medical and Research Assistant is feasible to complete as a controlled academic prototype, provided the team keeps the scope focused and closes the outstanding verification and acceptance activities.**

This overall judgment is based on the documented project architecture, repository implementation, recorded automated tests, comparative evaluation and four feasibility assessments. It does not establish production readiness, clinical validation, diagnostic accuracy, regulatory compliance or suitability for use in patient care.

## 5.5 Limitations of this study

The conclusions should be interpreted within the following limitations:

- **Small and non-uniform system sample:** eight systems were selected for relevance, but they serve different user groups and purposes. The sample is not an exhaustive survey of the market.
- **Different evaluation methods:** Consensus and PubMed received hands-on testing; Elicit was inspected through an existing workspace; several other systems were assessed through public information or repository review. These evidence types are not equivalent.
- **Restricted access:** authenticated OpenEvidence access was not obtained, and Medical Assistants AI was not evaluated through an activated trial. The study therefore does not make direct performance comparisons for those systems.
- **Limited test scenarios:** the hands-on tests used a small number of medical-research questions. They are exploratory observations, not a statistically representative benchmark.
- **Incomplete citation verification:** observing citations or source links does not prove that every cited publication supports the associated claim. Full claim-level citation auditing was not completed across the systems.
- **No clinical validation:** the project and competitor evaluations did not involve a prospective clinical study, clinician-supervised diagnostic validation or assessment of patient outcomes. Software tests and research-answer examples cannot establish clinical safety or accuracy.
- **Changing products and services:** features, model providers, pricing, account requirements, usage limits and access policies may change after the recorded evaluation dates.
- **No confirmed total operating budget:** the project records do not provide actual provider invoices, measured usage forecasts, approved funding or a reliable total cost in INR.
- **No committed calendar completion date:** team availability and the institution's final submission/demo date were not available for a defensible calendar schedule.
- **Remaining project verification:** UI usability and accessibility cases, full end-to-end integration, live runtime smoke testing, selected live-provider/database behavior, security review, user acceptance and clean-checkout handover still require recorded evidence. CI-005 was recorded as blocked pending authorized manual runtime access.
- **Scope and architecture differences:** the current repository implementation does not exactly match every technology description in the CP1 SRS. The project documentation and diagrams should reflect the actual approved implementation.

Accordingly, the study supports a conditional feasibility decision for an academic prototype, not a guarantee that every proposed feature is complete or that the system is ready for clinical or production deployment.

## 5.6 Final recommendation

**Recommendation: Proceed with the AI Medical and Research Assistant as a controlled academic prototype, with a frozen P0 scope and explicit verification gates.**

The project has a reasonable technical foundation, a relevant set of biomedical retrieval sources, an available AI-provider integration, optional RAG support and a documented automated test baseline. The comparative evaluation also identifies practical design lessons from research-answering, literature-screening and bibliographic-search systems. These factors support continuing the project rather than restarting the design or attempting to reproduce a broad commercial healthcare platform.

Before declaring the prototype complete, the team should:

1. Confirm and freeze the P0 requirements and maintain requirement-to-code-to-test traceability.
2. Complete the blocked deployed home-route and health-endpoint smoke test with authorized access.
3. Run and record the complete end-to-end user workflow using synthetic/non-sensitive queries and data.
4. Manually inspect representative retrieval results and verify that selected answer claims are supported by the linked original sources.
5. Test empty results, conflicting evidence, provider/API failures, rate limits and safety-sensitive query handling.
6. Verify database access controls, data isolation, secret handling and the configured persistence/RAG paths.
7. Complete UI, responsive-layout, keyboard/accessibility and user-acceptance checks; record feedback and retest critical defects.
8. Perform a clean-checkout setup and handover rehearsal, and document known limitations for the final demonstration.

The team should defer optional modules until the core workflow passes these gates. Any later move toward real patient information, clinical workflows or public production use requires a separate assessment of privacy, security, regulatory obligations, clinical oversight, validation, support and operating costs.

**Final decision:** The project is **conditionally feasible and recommended to proceed within the defined academic scope**. Its success should be judged by a reliable, transparent and source-traceable research-assistance workflow—not by the number of AI features or by claims of clinical capability.

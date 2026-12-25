# 3. Comparative Analysis

## 3.1 Purpose and scope

This chapter compares the eight systems evaluated for the **AI Medical and Research Assistant** capstone:

1. Multi-Agent Medical Assistant
2. WellAlly Health
3. MIRA
4. OpenEvidence
5. Consensus
6. Elicit
7. PubMed
8. Medical Assistants AI

The comparison uses the individual evaluation reports in the [systems](systems/) directory and the common criteria defined in [02-evaluation-criteria.md](02-evaluation-criteria.md).

The proposed capstone focuses on conversational medical research question answering, scientific-paper retrieval, RAG and semantic search, citation-supported responses, and comparison of evidence across papers. The systems reviewed are not all direct competitors: some are scholarly search engines, some are research assistants, some are clinical workflow products, and some are developer-oriented technical projects.

### Evidence and comparison method

The individual evaluations used different methods and levels of access. Consensus was tested through a live account; Elicit was inspected through an existing workspace containing generated responses; PubMed was tested through its public search interface. The other reports primarily use public documentation, website inspection, or GitHub source-code review. OpenEvidence and Medical Assistants AI were not tested in authenticated sessions.

The following labels are used throughout:

- **Tested:** The team performed the relevant interaction and recorded the observed result.
- **Existing output inspected:** A previously generated response or workspace was inspected, but a new prompt was not submitted.
- **Observed:** A feature or result was visible on a public interface.
- **Documented:** The vendor or repository describes the capability; the team did not execute it.
- **Not established / Not verified:** The reviewed evidence did not establish the capability or its behavior. This does not prove the feature is absent.
- **Not tested:** No meaningful functional test was performed.

No overall numerical score or winner is assigned. The evaluation methods, access levels, and tested capabilities differ too much for a defensible common performance ranking. Clinical accuracy and safety were not validated.

## 3.2 System overview

| System | Primary category | Main purpose evidenced by evaluation | Evaluation basis |
|---|---|---|---|
| [Multi-Agent Medical Assistant](systems/01-multi-agent-medical-assistant.md) | Open-source multi-agent medical assistant | Developer-oriented medical QA, document RAG, web search, image-analysis and voice workflows | GitHub source-code and documentation review; not executed |
| [WellAlly Health](systems/02-wellally-health.md) | AI-assisted personal health record and health-management workflow | Organizing and interpreting an individual's health records through Claude Code commands and specialist workflows | GitHub source-code and documentation review; not executed |
| [MIRA](systems/03-mira.md) | AI research-agent platform with medical-AI research workflows | Planning and carrying out research tasks, experiments and reporting; medical imaging, radiomics and survival-analysis skills | Official website, documentation and GitHub review; not executed |
| [OpenEvidence](systems/04-openevidence.md) | Clinician-oriented medical knowledge and decision-support assistant | Medical question answering with references to clinical literature and guidelines, alongside clinical workflow tools | Desk research; authenticated professional access not obtained |
| [Consensus](systems/05-consensus.md) | AI-powered academic research platform | Answering research questions, finding papers, synthesizing study findings and providing citations | Hands-on practical evaluation |
| [Elicit](systems/06-elicit.md) | AI-assisted literature-review and evidence-synthesis platform | Screening literature, extracting trial information and producing multi-study research summaries | Existing workspace/page inspection; no new prompts submitted |
| [PubMed](systems/07-pubmed.md) | Biomedical literature search engine and bibliographic database | Searching and filtering biomedical publication records and abstracts | Hands-on public search-interface evaluation |
| [Medical Assistants AI](systems/08-medical-assistants-ai.md) | Clinical documentation and workflow platform | Medical scribing, structured notes, patient-file QA, follow-up and EHR-related workflows | Desk research and public-interface inspection; no authenticated trial |

## 3.3 Feature comparison matrix

The matrix summarizes the strongest evidence recorded in each system report. It is not a scorecard. “Documented” and “not verified” must not be interpreted as tested performance.

| System | Medical / clinical Q&A | Scholarly paper retrieval | Multi-paper synthesis | Citation / source support | Document or file workflows | Main emphasis |
|---|---|---|---|---|---|---|
| Multi-Agent Medical Assistant | Conversation and RAG agents visible in source; not executed | Local ingested-document retrieval and Tavily web search documented; PubMed invocation commented out in inspected flow | Multiple retrieved chunks can be passed to an LLM; dedicated comparative quality not tested | Source-document paths are added; DOI/PMID completeness and claim support not verified | Docling PDF parsing, tables, figures and image extraction documented | Technical implementation of multi-agent RAG and medical-image workflows |
| WellAlly Health | AI health chat and analysis commands documented; not executed | Scholarly retrieval not established in inspected repository | Specialist opinions and health-record analysis documented; research-paper comparison not established | Health-record organization documented; scholarly claim-level citations not established | Medical report/image extraction and structured personal health records documented | Personal health record management and AI-assisted health interpretation |
| MIRA | General research-agent interaction documented; clinical QA quality not tested | Literature-review/search skills documented; coverage and retrieval results not verified | Research synthesis and reporting workflows documented; clinical comparison not tested | Claim-level citation verification not established | Medical imaging, DICOM/NIfTI, radiomics and research artifacts documented | Broad research execution and medical-AI experimentation |
| OpenEvidence | Clinical question-answering product publicly described; not tested by team | Clinical literature and guideline references described; actual retrieval not tested | Evidence-based answer synthesis described; team did not test it | Citations and guideline references publicly described; team did not verify generated claims | Clinical workflow features documented; document-analysis behavior not tested | Clinician-facing medical knowledge and decision support |
| Consensus | Medical research question answered in the hands-on test | Relevant papers returned in the tested query; relevance was perceived as stronger near the top | Multiple-paper findings and differences were presented in the tested comparison | Citations were associated with individual findings; original publications could be opened where available; claim-level correctness was not fully audited | Original publication access and text, citation and PDF export observed | Research question answering, retrieval and evidence comparison |
| Elicit | Existing medical research answer inspected; no new prompt submitted | Existing workspace reported screening 87 of 253 trial reports and retrieving 21 full texts; five trials summarized in an evidence table | Existing comparison response synthesized head-to-head and modality-specific evidence | Author-year labels appeared near claims; cited-source links and table rows could not be opened in the inspection | Full-text retrieval and evidence-table workflow reported in the existing page; table itself not inspectable | Structured literature review, trial screening and evidence extraction |
| PubMed | No AI-generated answer observed | Keyword search returned 1,237 records in the tested query; two exact natural-language prompts returned zero | No built-in multi-paper synthesis observed | Rich bibliographic metadata including PMID/DOI and a Cite action; not claim-level citations | Abstract/full-text availability filters and article pages; default abstracts were not displayed in the captured results | Biomedical bibliographic search and filtering |
| Medical Assistants AI | Patient-file QA advertised; open-ended research QA not established | Dedicated scholarly search not established from public pages | Research evidence comparison not established from public pages | Claim-linked scientific citations not established from public pages | Patient-file and sample-report uploads advertised; PDF specifics not verified | Clinical documentation, scribing and healthcare workflow automation |

### Interpretation of the matrix

- **Consensus and Elicit** provide the clearest direct overlap with the capstone's research-question, literature-retrieval and evidence-synthesis goals in the evidence available to this study. Consensus was tested live; Elicit's existing generated workspace was inspected without submitting new prompts.
- **PubMed** provides a core scholarly retrieval and bibliographic source layer, but it does not generate synthesized medical answers in the tested search interface.
- **OpenEvidence** is directly relevant to clinical knowledge answering and citation-oriented medical information, but this team's functional performance evidence is limited by the lack of authenticated access.
- **Multi-Agent Medical Assistant** is a useful technical reference for RAG, hybrid retrieval, document parsing, reranking and agent routing. Its code review does not establish live retrieval or answer quality.
- **MIRA** is broader than a literature chatbot: its documented research-agent and computational medical-AI workflows include experiments and medical imaging, radiomics and survival analysis. Its scientific retrieval and citation quality were not functionally tested.
- **WellAlly Health** and **Medical Assistants AI** focus more on personal health-record management and clinical workflows, respectively, than on scholarly evidence retrieval. Their relevance is therefore more selective.

## 3.4 Comparison by evaluation criterion

### A. Medical research question answering

**Consensus** produced a response to the standardized type 2 diabetes and physical-activity question during the hands-on evaluation. The evaluator marked the checks in the experiment as successful and observed supporting research references. This is the strongest direct live evidence for this criterion in the study, but the small test does not establish clinical accuracy or safety.

**Elicit** had an existing response to the same question in the inspected workspace. Its narrative combined findings from several reviews and trials, reported estimated HbA1c changes, and included caveats about variation between studies and the uncertainty of ranking exercise types. The evaluator could not independently open the cited sources, so the response is recorded as an inspected platform output rather than independently verified medical evidence.

**OpenEvidence** publicly describes clinician-oriented medical question answering with research and guideline references. Because the team did not obtain authenticated access, its answer quality remains untested in this project. The Multi-Agent Medical Assistant, WellAlly and MIRA document conversational or AI-assisted workflows, but no standardized response was generated during this evaluation. Medical Assistants AI advertises questions about patient files; this does not establish open-ended scholarly medical QA. PubMed is a search engine and returned no direct synthesized answer in the tested interface.

**Comparison finding:** Consensus and Elicit supplied the most concrete answer-level evidence in this study. OpenEvidence is a relevant product by stated purpose but cannot be functionally ranked from this evaluation. Other products document adjacent capabilities, not comparable tested outcomes.

### B. Research-paper retrieval

**PubMed** returned 1,237 records for the tested keyword-style query and displayed bibliographic information, including titles, authors, journals, publication dates, PMIDs and DOIs. It also exposed publication-date, article-type and text-availability filters, sorting options, and export-related controls. The results included highly relevant papers as well as adjacent studies, illustrating why result counts alone do not measure relevance. The two exact full-sentence queries returned zero results; the report correctly limits that finding to those exact queries and notes PubMed's Automatic Term Mapping behavior.

**Consensus** returned a useful set of papers for the tested keyword query. The evaluator considered results near the top more relevant, with perceived relevance decreasing farther down the list. Publication years were visible. No filters were observed in that particular test; this is not a claim that no filters exist anywhere in the product.

**Elicit**'s existing workspace described a multi-stage search and screening process: 253 candidate trial reports, 87 screened, 21 full texts retrieved and five trials summarized in an evidence table. The evidence table and clickable source records were not available for inspection, so the counts and narrative are recorded as displayed by Elicit, not independently reproduced.

**Multi-Agent Medical Assistant** documents retrieval from a locally populated Qdrant collection, dense and sparse/BM25 retrieval, query expansion and reranking. Its inspected prompt refers to a limited pre-ingested knowledge scope; the PubMed search class was present but commented out in the inspected active web-search flow. This is a technical design reference, not a tested live biomedical search service.

MIRA's literature-search skills are documented, but the team did not establish corpus coverage, result metadata or retrieval quality. OpenEvidence's literature access is described in public materials but was not tested. WellAlly and Medical Assistants AI did not establish dedicated scholarly retrieval in the inspected material.

**Comparison finding:** PubMed offers the clearest structured bibliographic retrieval and metadata. Consensus and Elicit provide research-oriented discovery and screening/synthesis workflows. A capstone implementation can use a bibliographic source such as PubMed for records while adding relevance ranking, filters and a separate synthesis layer.

### C. Evidence comparison and synthesis

**Consensus** presented findings from multiple papers, explained differences between study outcomes and associated citations with individual findings in the tested scenario.

**Elicit**'s existing comparison response distinguished direct head-to-head randomized comparisons, pooled estimates and individual modality-versus-control trials. It reported sample sizes and effect estimates and discussed sensitivity analyses, population restrictions and methodological limitations. The response displayed seven cited-source labels, but the evaluator could not open the underlying sources or inspect the full evidence table.

MIRA and the Multi-Agent Medical Assistant document general research synthesis or multi-document response workflows, but their clinical study-comparison performance was not tested. OpenEvidence's public positioning includes synthesis of medical evidence, but this team's actual output is unavailable. PubMed does not provide this synthesis in the tested search-results interface. The WellAlly and Medical Assistants AI evaluations did not establish scholarly cross-paper comparison.

**Comparison finding:** Consensus and Elicit demonstrate the clearest evidence-comparison workflows in the available evaluation record. Elicit exposes more structured trial-screening and comparison details in its inspected output, while Consensus was directly used for a comparison prompt. Neither evaluation independently validates all underlying medical claims.

### D. Citation and source traceability

Citation presence and citation correctness are different criteria.

- **Consensus:** Citations were associated with individual findings, and original publications could be opened where access was available. The report does not contain a completed claim-by-claim verification table, so full citation correctness remains unestablished.
- **Elicit:** Author-year citations appeared adjacent to findings and the page indicated cited-source counts. The inspection interface did not allow the evaluator to open the citation targets or verify the claim-to-paper relationship.
- **PubMed:** Provides bibliographic records and identifiers such as PMID and DOI, with a Cite action. This supports locating and exporting references, but it does not link generated claims to evidence because the tested search interface did not generate such claims.
- **OpenEvidence:** Public materials describe references to medical literature and guidelines. No generated answer was obtained by the team for source-level verification.
- **Multi-Agent Medical Assistant:** Source-document paths are added to RAG responses in the inspected code. This is not equivalent to verified DOI/PMID metadata or claim-level citation support.
- **MIRA:** Citation-grounding and claim-level verification were not established by the reviewed evidence.
- **WellAlly:** Personal health-record organization and AI analysis are documented; scholarly claim-level citation support was not established.
- **Medical Assistants AI:** No claim-linked scholarly citations were established from the inspected public pages.

**Comparison finding:** Citation display alone is insufficient. The capstone should preserve stable paper identifiers and source metadata, show which source supports each important claim, and provide a practical way to open the original publication. Citation correctness must be evaluated separately from citation presence.

### E. Document understanding and specialized workflows

The Multi-Agent Medical Assistant documents a detailed PDF pipeline using Docling, including text, table and figure extraction, image summarization, semantic chunking and storage in Qdrant. It also documents chest X-ray classification, skin-lesion segmentation and voice endpoints. These components were not executed.

WellAlly documents image-based extraction of medical reports and a structured personal health-record workflow, including AI health-chat and specialist instructions. Its repository uses JSON/filesystem-oriented storage in the inspected design; no conventional vector database or scholarly corpus was established.

MIRA documents medical image-analysis skills, including classification, segmentation and detection, along with radiomics and survival analysis. These are computational medical-research workflows, not proof of paper-ingestion or citation accuracy.

Elicit's existing output reports full-text retrieval and trial extraction, but the evidence table itself could not be opened. Consensus allowed access to original publications where available and offered text, citation and PDF export. PubMed displayed abstracts only as snippets in the captured default results; the Abstract display format was not tested. Medical Assistants AI advertises patient-file and sample-report uploads, but the supported formats and PDF analysis behavior were not verified. OpenEvidence's additional clinical workflows were documented but not functionally tested.

**Comparison finding:** Document processing is not one uniform capability. Parsing a research PDF, extracting a patient's medical report, analyzing a medical image, and retrieving a full-text paper are distinct workflows. The capstone should prioritize research-paper parsing and metadata preservation before adding unrelated clinical documentation or imaging features.

### F. Architecture, extensibility and deployment

The Multi-Agent Medical Assistant provides the most detailed source-visible RAG architecture in the reviewed set: FastAPI, LangGraph, LangChain, Qdrant, dense and sparse retrieval, Docling, query expansion and CrossEncoder reranking. It also has setup and external-provider requirements, and its implementation was not run.

MIRA documents a broader research-agent architecture with CLI, web and desktop interfaces, model-provider choices, tool/skill execution, team roles, experiment artifacts and self-hosting options. Its medical-AI skills broaden its scope beyond the capstone's core research retrieval workflow. The exact biomedical RAG and citation-verification implementation was not established.

WellAlly is a Claude Code-based health-record workflow with filesystem/JSON storage and instruction-driven AI operations. Its local data organization should not be mistaken for proof that remote model inference or MCP-based image processing stays offline.

Consensus, Elicit and OpenEvidence are evaluated as hosted research/medical platforms rather than source-code architecture references. Their internal retrieval and model architecture should not be inferred from their outputs. PubMed is a public bibliographic search service, not a generative AI stack. Medical Assistants AI's inspected public pages did not disclose enough technical detail to compare its internal architecture.

**Comparison finding:** The repository-based systems offer implementation ideas, while hosted platforms offer observable user workflows. These are different kinds of evidence and should not be ranked as though they were equivalent products.

### G. Access, privacy and operational considerations

- **Consensus:** Registration was required in the observed workflow. The evaluator reported that most tested features were available without payment during the evaluation period, while Snapshot had a separate observed monthly allowance. Approximately half of the account's monthly usage allowance was consumed after four questions. These are account- and date-specific observations, not guaranteed current plan terms.
- **Elicit:** The evaluation was limited to an accessible existing workspace. The report does not establish full account, plan or usage entitlements for all users.
- **OpenEvidence:** The team did not obtain authenticated access because professional eligibility requirements were not established for the evaluators. This is an evaluation access limitation, not evidence that the product is universally unavailable to students.
- **PubMed:** Public search access was available without an account for the tested searches. Advanced features such as alerts and saved filters have separate account-related workflows.
- **Multi-Agent Medical Assistant:** Public source code is available under the repository's stated Apache 2.0 license, but running it requires setup, data ingestion and external service credentials for selected features.
- **WellAlly:** Repository instructions and workflows are publicly inspectable; use depends on Claude Code and referenced integrations. Local file storage does not prove all AI processing is local.
- **MIRA:** Public repositories and self-hosting instructions are available. Provider, model and deployment choices affect configuration, cost and data handling. Local-first does not automatically mean offline inference.
- **Medical Assistants AI:** The public site advertises a 14-day trial without a credit card and paid usage/enterprise options. The team did not activate the trial or enter an authenticated environment. Vendor claims about encryption, HIPAA and BAA availability were not independently audited.

**Comparison finding:** Access requirements and data-handling models differ significantly. Before selecting external services or deployment approaches, the capstone must evaluate API costs, provider terms, data retention, external transmission, licensing and practical access.

## 3.5 System-by-system findings

### 1. Multi-Agent Medical Assistant

**Most relevant contribution:** A detailed developer-oriented example of multi-agent routing and RAG engineering. The inspected source documents PDF parsing, image and table extraction, semantic chunking, dense/sparse hybrid retrieval, reranking and response-grounding instructions.

**Main limitations for comparison:** No runtime tests were performed; its PubMed invocation was commented out in the inspected flow; the documented corpus was limited; and source paths do not prove claim-level bibliographic citation correctness. Some image-analysis functions are narrow or marked as upcoming.

**Implication for our project:** Use it as an architectural reference for document ingestion, hybrid retrieval, reranking and workflow separation, not as a proven performance benchmark.

### 2. WellAlly Health

**Most relevant contribution:** AI-assisted organization and interpretation of personal health records, including report extraction, specialist workflows and health-record analysis instructions.

**Main limitations for comparison:** Its primary purpose is personal health information management rather than scholarly research retrieval. The reviewed repository did not establish PubMed-style paper search, a research corpus, or citation-grounded cross-paper synthesis. No runtime testing was performed.

**Implication for our project:** Consider structured document extraction and specialist workflow organization only if they support the capstone's scope. Do not expand the project into a personal health-record product without a clear requirement.

### 3. MIRA

**Most relevant contribution:** A research-agent model that combines planning, tools, experiment execution, project artifacts and scientific reporting. Its documented medical-AI skills include medical imaging, radiomics and survival analysis.

**Main limitations for comparison:** The team did not install or run it. The reviewed material did not establish clinical paper retrieval coverage, a dedicated biomedical RAG pipeline or verified claim-level citations.

**Implication for our project:** Consider modular research workflows, explicit approval, experiment traceability and report generation. Keep the capstone's primary focus on medical literature retrieval and evidence synthesis.

### 4. OpenEvidence

**Most relevant contribution:** A clinician-oriented product whose public materials describe medical question answering with references to clinical research and guidelines.

**Main limitations for comparison:** No authenticated session or standardized prompt was tested by the team. Citation quality and clinical answer performance therefore cannot be directly compared with Consensus or Elicit in this evaluation. Published independent research discussed in the individual report is useful background but does not replace this team's own functional test.

**Implication for our project:** Treat claim-linked references, guideline context and transparent clinical uncertainty as important design considerations. Do not claim performance parity or superiority without comparable testing.

### 5. Consensus

**Most relevant contribution:** The clearest hands-on demonstration in this study of the combined workflow: medical research question answering, research-paper retrieval, comparison of multiple studies, citation display and export.

**Main limitations for comparison:** The evaluation covered a small number of prompts. Search filters were not observed in the tested retrieval workflow, result relevance appeared to decline lower in the list, and the ranking algorithm was not established. Citation correctness was not fully audited. The observed usage allowance may constrain repeated use.

**Implication for our project:** Prioritize claim-level citations, useful filters, transparent source access, evidence comparison and clear usage-limit communication.

### 6. Elicit

**Most relevant contribution:** The inspected workspace exposed detailed literature-review behavior: trial-focused screening, full-text retrieval counts, evidence-table organization and comparison of direct head-to-head studies with methodological caveats.

**Main limitations for comparison:** The team inspected existing outputs rather than submitting new prompts. The evidence table and citation destinations could not be opened, and paper-level metadata and claim support could not be independently verified.

**Implication for our project:** Consider structured extraction fields for population, intervention, comparator, outcome, study design and limitations. Preserve screening provenance and distinguish candidate, screened, full-text-retrieved and included-study counts.

### 7. PubMed

**Most relevant contribution:** Public biomedical bibliographic retrieval with publication metadata, PMID/DOI identifiers, article-type filters, date filters, text-availability filters and sorting.

**Main limitations for comparison:** The tested search interface did not generate direct answers or synthesize evidence across papers. The exact full-sentence prompts returned zero results, while the keyword query returned a large result set that included some adjacent or less relevant records. Full abstract display was not tested.

**Implication for our project:** PubMed is a valuable retrieval/data-source layer. The capstone can add query handling, relevance ranking, evidence extraction and synthesis above bibliographic search rather than attempting to replace the underlying literature index.

### 8. Medical Assistants AI

**Most relevant contribution:** Advertised clinical documentation workflows, patient-file question answering, specialty templates, patient follow-up and EHR-related functions.

**Main limitations for comparison:** No authenticated trial or prompt testing was performed. Scholarly paper retrieval, citation-grounded research answers and cross-paper synthesis were not established by the inspected public pages. Vendor privacy and compliance claims were not independently audited.

**Implication for our project:** Patient-file QA and document interaction are adjacent design ideas, but clinical scribing and EHR automation are outside the capstone's primary research-assistant scope.

## 3.6 Key findings across all systems

1. **No single evaluated system was shown to cover every project objective under the same test conditions.** The systems specialize in different combinations of literature retrieval, clinical QA, evidence synthesis, personal health records, research execution and clinical workflow automation.
2. **Research discovery and evidence synthesis are separate capabilities.** PubMed demonstrates bibliographic retrieval; Consensus and Elicit demonstrate research-answer and synthesis workflows in the evidence available to this study.
3. **Citation presence is not citation validation.** The reports show different forms of source support, but most do not contain a complete independent claim-to-source audit.
4. **Structured study extraction is valuable.** Elicit's displayed workflow highlights the importance of preserving study design, population, intervention, comparator, outcomes and methodological limitations.
5. **Hybrid retrieval and reranking are promising architecture patterns, not automatic guarantees of quality.** The Multi-Agent Medical Assistant repository documents these techniques, but no retrieval benchmark was run.
6. **Research-agent orchestration is broader than the capstone's core requirement.** MIRA and the Multi-Agent Medical Assistant offer useful workflow ideas, but their imaging, voice, experiment and agent features should not distract from the essential research functions.
7. **Clinical workflow products solve a different problem.** WellAlly and Medical Assistants AI focus on personal health information and clinical documentation workflows rather than scholarly evidence retrieval.
8. **Access and privacy need explicit design decisions.** Hosted platforms, local-first applications and self-hosted code have different authentication, provider, data-transmission and cost implications.
9. **This study is not a clinical validation exercise.** The observed outputs and repository descriptions do not establish that any product is safe for diagnosis or treatment decisions.

## 3.7 Opportunities and recommendations for our project

Based on the comparison, the following priorities are recommended for the capstone. These are design recommendations, not claims that the project already implements them.

### Core priorities

1. **Reliable biomedical retrieval:** Provide search across appropriate biomedical sources and preserve title, authors, journal, year, PMID, DOI and source URL.
2. **Search refinement:** Support query normalization, relevant filters (such as year and study type where available), sorting and transparent result metadata.
3. **Evidence-grounded medical QA:** Generate answers from retrieved sources and clearly indicate when evidence is insufficient or conflicting.
4. **Claim-level citations:** Associate important factual statements with the publications or passages supporting them. Make the original source easy to open.
5. **Structured evidence comparison:** Extract and compare study design, population, intervention, comparator, outcomes, effect estimates and limitations rather than merging findings into an unstructured paragraph.
6. **Document processing:** Parse research-paper PDFs while preserving headings, tables, figures and bibliographic metadata where permitted.
7. **Retrieval evaluation:** Build a fixed test set and assess relevance with measures such as Precision@K, Recall@K, nDCG and Mean Reciprocal Rank.
8. **Citation and grounding evaluation:** Check whether references resolve correctly and whether the cited source actually supports the associated claim.

### Additional priorities

- Consider hybrid dense and keyword retrieval and a reranking stage, then retain them only if evaluation shows measurable benefit.
- Keep research retrieval, medical question answering and evidence comparison as separate but connected workflows.
- Record source provenance, retrieval date and processing status.
- Clearly communicate uncertainty, study limitations and the difference between evidence summaries and clinical advice.
- Document external model-provider data handling, API costs, rate limits and fallback behavior.
- Keep advanced medical imaging, radiomics, survival analysis, voice interaction, personal health records and EHR automation outside the initial scope unless explicitly required.

## 3.8 Limitations of this comparative analysis

- The eight systems were not tested under identical conditions. Only selected workflows in Consensus and PubMed were directly exercised; Elicit was inspected through existing generated outputs; several other systems were evaluated through documentation or source code.
- OpenEvidence and Medical Assistants AI were not tested in authenticated environments. Their capabilities are therefore not ranked by observed output quality.
- The number of prompts and observations was small and does not represent a comprehensive benchmark.
- Citation display was observed in some systems, but source-level claim verification was incomplete or unavailable.
- Product features, pricing, access rules and documentation may change after the recorded evaluation dates.
- Repository code review does not prove successful installation, execution, deployment or clinical performance.
- Vendor claims and independent publications are contextual evidence, not substitutes for reproducible tests by the project team.
- No system received a numerical rating because the evidence is not sufficiently comparable across all criteria.

## 3.9 Comparative conclusion

The evaluation suggests that the proposed **AI Medical and Research Assistant** should be designed as an integrated medical-literature research workflow rather than as only a chatbot or only a paper-search interface.

PubMed demonstrates the importance of structured biomedical indexing and bibliographic metadata. Consensus and Elicit show useful approaches to research question answering, literature discovery and evidence synthesis. The Multi-Agent Medical Assistant offers implementation ideas for document parsing, hybrid RAG and reranking. MIRA illustrates broader research-agent orchestration and experiment traceability. OpenEvidence provides a relevant clinician-oriented reference for medical knowledge answers and guideline-linked information, although this team could not test it directly. WellAlly and Medical Assistants AI illustrate adjacent personal-health-record and clinical-workflow use cases.

The strongest project opportunity is to combine **reliable paper retrieval, structured evidence extraction, transparent claim-level citations and careful cross-study comparison** in one accessible workflow. Whether the capstone can achieve these goals within its technical, economic, operational and schedule constraints is addressed separately in [04-feasibility-assessment.md](04-feasibility-assessment.md).

## 3.10 Evidence references

The individual reports below contain the detailed observations, exact prompts where applicable, source links, access limitations and supporting evidence.

| No. | System | Evaluation report |
|---|---|---|
| 1 | Multi-Agent Medical Assistant | [01-multi-agent-medical-assistant.md](systems/01-multi-agent-medical-assistant.md) |
| 2 | WellAlly Health | [02-wellally-health.md](systems/02-wellally-health.md) |
| 3 | MIRA | [03-mira.md](systems/03-mira.md) |
| 4 | OpenEvidence | [04-openevidence.md](systems/04-openevidence.md) |
| 5 | Consensus | [05-consensus.md](systems/05-consensus.md) |
| 6 | Elicit | [06-elicit.md](systems/06-elicit.md) |
| 7 | PubMed | [07-pubmed.md](systems/07-pubmed.md) |
| 8 | Medical Assistants AI | [08-medical-assistants-ai.md](systems/08-medical-assistants-ai.md) |

Additional supporting material is stored in the [screenshots](screenshots/) and [test-results](test-results/) directories where available.

# 4. Feasibility Assessment

Assess the proposed AI Medical and Research Assistant using project requirements, implementation evidence, system evaluations and realistic constraints. Update this document as evidence becomes available.

## 4.1 Technical feasibility

### 4.1.1 Assessment basis and scope

This assessment uses three primary sources:

- The CP1 Software Requirements Specification (SRS), including its software/hardware requirements, functional and non-functional requirements, system architecture and database design.
- The current repository implementation and engineering documentation, particularly [PROJECT_SPEC.md](../../PROJECT_SPEC.md), [BACKEND.md](../../BACKEND.md), [CP1 SRS engineering baseline](../../docs/CP1_SRS_BASELINE.md), [CP2 implementation and testing plan](../../docs/CP2_IMPLEMENTATION_PLAN.md), source modules, database migrations and recorded test results.
- The comparative findings in [03-comparative-analysis.md](03-comparative-analysis.md), which identify relevant approaches to biomedical retrieval, evidence synthesis, RAG and citation presentation.

The CP2 course outline (2CEIT605) expects students to implement and integrate project modules, develop test suites, conduct system-integration, user-acceptance and edge-case testing, and submit documented source code. The assessment therefore considers both whether the design is technically implementable and whether the current implementation has evidence of verification.

The conclusion is limited to an academic educational and research-assistance prototype. It does not establish clinical validity, production readiness, regulatory compliance or suitability for diagnosis and treatment.

### 4.1.2 Proposed requirements compared with the current implementation

The SRS describes a layered web application with a presentation layer, query processing, semantic retrieval, AI/RAG processing, research evidence and source presentation, a data/knowledge layer and external services. Its intended workflow is technically coherent: accept a question, retrieve relevant information, prepare context, generate an answer and present supporting sources.

The repository contains a more concrete implementation of this workflow. It uses React 19 and TypeScript with TanStack Start and TanStack Router, Vite, Nitro and Tailwind CSS. Server-side processing is implemented through TanStack Start server functions and server-only modules. This differs from the SRS's proposed Node.js/Express backend: Node.js remains the runtime environment, but a separate Express API server is not the documented implementation. The difference is an implementation choice rather than an inherent technical blocker, provided the team keeps the SRS, architecture diagrams and final report consistent with the actual code.

The SRS lists Supabase, PostgreSQL and pgvector as the proposed database and vector-storage technologies. The repository contains Supabase SQL migrations for the RAG knowledge base and CP2 platform data. It also contains application routes and server modules for authentication, conversations, documents and administration. However, the existence of routes, schema and source files alone does not prove that every workflow has passed end-to-end testing against a live database.

The repository's [PROJECT_SPEC.md](../../PROJECT_SPEC.md) describes the first prototype as narrower than the full SRS and identifies several capabilities as excluded from the initial prototype. The later CP2 implementation plan separately classifies account, history, document and administrator modules as conditional scope. Consequently, the team should use the faculty-approved CP2 scope and current implementation baseline when deciding which SRS functions must be demonstrated; designed or future features should not automatically be reported as completed.

### 4.1.3 Frontend and backend technologies

**Frontend:** React and TypeScript are suitable for a component-based, interactive web interface. The current implementation includes question-entry and answer components, evidence and source presentation, research history and other application routes. TanStack Start provides the application framework and server-function integration, while Vite and Nitro support development and deployment. Tailwind CSS and the existing component library support responsive interface development.

**Backend:** Server-side TypeScript modules separate application processing from browser-facing components. The repository documents input validation, query routing, source retrieval, AI-provider selection, structured response validation and source assembly in the server-side assistant pipeline. This separation is appropriate for keeping provider credentials and privileged database access outside the browser.

**Technology compatibility:** The selected technologies are established web-development tools and are compatible with the repository's current architecture. The committed Bun lockfile and package scripts provide a reproducible dependency and quality-check workflow. The repository's Vercel configuration identifies TanStack Start as the framework, and its CP2 test records document successful build-pipeline runs. These facts support implementation feasibility; they do not independently prove that every deployed route or external integration works in production.

**Assessment:** The frontend and server architecture are technically suitable for the project's scale. Maintaining a single documented architecture is important: the final report should describe TanStack Start server functions rather than imply that an Express backend is running unless a separate Express service is subsequently added.

### 4.1.4 AI model integration and response generation

The current backend supports a configurable server-side provider chain for Gemini, OpenAI, Anthropic and Groq. Gemini is the primary configured provider in the documented setup, with a secondary Gemini model option; other providers can be enabled through environment variables. The provider abstraction allows the team to change models or use a fallback without redesigning the complete frontend.

The assistant pipeline constructs a medical/research-oriented system prompt, includes retrieved context, requests a structured JSON response and checks that the response has the expected fields. Provider calls use server-side credentials. The implementation also distinguishes live AI generation from a curated offline fallback, which is important because a fallback answer must not be represented as a live model response.

This architecture is implementable, but model integration remains dependent on external service availability, credentials, rate limits, model changes, network latency and provider-specific response behavior. The provider configuration tests recorded in the repository verify provider selection and configuration, not the correctness of live model outputs or every provider's behavior during real outages. Provider-specific integration and safety behavior must continue to be tested with controlled synthetic questions.

**Assessment:** AI integration is technically feasible through the existing provider abstraction. It is not possible to guarantee identical response quality across providers, and model output must remain subordinate to retrieved evidence and the application's medical-safety rules.

### 4.1.5 Biomedical information retrieval and source availability

The implemented retrieval layer connects to PubMed through the NCBI E-utilities interface and retrieves bibliographic information and abstracts. It also retrieves patient-facing health information from the World Health Organization (WHO) and MedlinePlus. The query router classifies requests into general medical, research, medication, urgent-safety and non-medical categories, then selects applicable retrieval sources and result limits.

This combination is technically appropriate for a prototype because it separates scholarly research records from general health guidance. PubMed can support literature discovery, while WHO and MedlinePlus can provide contextual health information. The comparative study also found PubMed useful as a biomedical bibliographic source and Consensus/Elicit useful as examples of research synthesis and evidence exploration.

Important limitations remain:

- The current PubMed retrieval path uses article metadata and abstracts; it should not be described as unrestricted full-text access to every publication.
- Full-text availability and reuse rights depend on the individual publication and source. The team must respect source terms, copyright and API usage guidance rather than assume that every paper can be downloaded, stored or redistributed.
- The current query router uses deterministic term matching. This is understandable and testable, but a query that uses unexpected wording may be classified incorrectly. It should be evaluated against a fixed set of representative medical, research, medication, urgent and non-medical questions.
- Retrieval can return no results, incomplete metadata, outdated material or sources that are only partially relevant. Timeouts, upstream service changes and API limits can also affect availability.
- The project has not established that all biomedical databases, publishers or subscription full texts can be integrated without access restrictions.

**Assessment:** Retrieval from the currently configured public sources is technically feasible. Broad coverage of all biomedical literature and guaranteed full-text access are outside what the current implementation establishes.

### 4.1.6 RAG, embeddings and vector storage

The repository contains an optional RAG pipeline using Supabase PostgreSQL with the pgvector extension. Its migration defines medical-document and medical-chunk tables, a 768-dimensional vector column, a vector similarity index and SQL functions for similarity matching. A later migration adds a retrieval function with optional source-type, organization and publication-year filters.

The current embedding module uses Google's Gemini embedding API with the `gemini-embedding-001` model and validates that returned vectors contain exactly 768 finite numeric values. The indexing module normalizes and chunks retrieved article abstracts or trusted-source descriptions, creates embeddings and stores chunks with source metadata. A content hash is used to avoid re-indexing unchanged source content. At query time, the system embeds the question, searches the vector database and selects relevant chunks according to retrieval options.

This design is technically feasible for an academic prototype. It uses a conventional document/chunk/embedding pattern and preserves source URL, title, organization and other metadata alongside retrieved text. RAG is explicitly optional: when Supabase is not configured or retrieval fails, the assistant is designed to continue using live PubMed and trusted-source retrieval where available.

The following constraints should be recorded:

- The current RAG ingestion path indexes the evidence retrieved for a query, including PubMed abstracts and trusted-source descriptions. This is not evidence of a comprehensive, pre-indexed corpus of all biomedical full-text papers.
- Embedding generation depends on the configured Gemini embedding API even if another provider is selected for answer generation. The current vector schema and code require the specified model and 768 dimensions; changing either requires coordinated code and database changes.
- Ingesting new evidence can add latency and external embedding requests to a user query. Indexing should be monitored and, if the knowledge base grows, may need to move to a controlled background ingestion process.
- Retrieval similarity is not equivalent to scientific quality or clinical correctness. Thresholds, chunk size, overlap, top-k selection, duplicate handling and metadata filters require evaluation against a representative, labeled query set.
- The database migrations enable Row Level Security (RLS), and privileged Supabase access is performed by server-side code using a secret key. The team must verify database policies, access boundaries, backup and retention arrangements in the actual Supabase project; migration files alone do not demonstrate a complete production security configuration.

**Assessment:** The optional RAG and pgvector implementation is technically feasible at prototype scale. Its usefulness depends on the quality and coverage of indexed source material, retrieval evaluation and correct management of embedding configuration and database access.

### 4.1.7 Citation traceability and evidence quality

The current pipeline assembles source records from PubMed, WHO, MedlinePlus and retrieved RAG chunks, validates that source URLs use safe HTTP(S) links and removes duplicate URLs before returning the response. The frontend includes components for displaying source information and evidence. This provides a practical foundation for source transparency and lets users inspect the material used by the application.

However, source presence is not the same as claim-level citation verification. In the current response assembly, retrieved sources are attached to the answer as a source list; the implementation does not establish a verified mapping from every individual sentence or medical claim to the exact supporting passage. The team should therefore describe the current feature as response-level source support, not as fully verified claim-level citations.

The current study-type classification also maps selected study labels to broad evidence-level labels using simple rules. Study design alone cannot establish the certainty or quality of a body of evidence. For example, a systematic review or randomized trial can still have important limitations. These labels should be treated as preliminary metadata, not as a validated clinical evidence-grading system.

Recommended technical improvements are to retain stable identifiers such as PMID/DOI where available, preserve the retrieved passage and its document/chunk identifier, show which sources support each important claim, and manually verify a sample of generated claims against the original publication. Conflicting, weak or absent evidence should be communicated explicitly.

**Assessment:** Traceable source presentation is feasible and partially implemented. Reliable claim-level attribution and scientific evidence grading require additional design, evaluation and verification.

### 4.1.8 Database, authentication and document handling

The CP1 SRS describes relational entities for users, conversations, messages, documents, document chunks and citations. The current CP2 migration defines corresponding platform structures using names such as `app_users`, `conversations`, `conversation_messages`, `uploaded_documents` and `uploaded_document_chunks`, alongside audit-log storage. The repository also contains server-side authentication, conversation and document API routes.

This is a reasonable relational design for the application's account and workflow data. Foreign-key relationships, indexes and ownership fields provide a foundation for organizing user records. The RAG knowledge base is separated into source-document and chunk tables. The repository includes tests for selected document extraction and conversation-store behavior.

Nevertheless, the implementation and testing records must be read carefully. A unit test using an in-memory store does not prove live Supabase persistence or database-level isolation. Authentication helper tests do not prove every deployed cookie, session, authorization and cross-user API scenario. Upload parsing tests do not establish that every document type, large file, malformed PDF or external storage scenario is safe in production. API-level authorization, live database integration and document lifecycle behavior should be verified before these modules are treated as fully validated.

**Assessment:** The database and supporting platform modules are technically achievable with the existing stack. Their security and operational correctness depend on end-to-end testing against the configured database and deployed application.

### 4.1.9 Security, privacy and medical safety

The SRS requires API keys and sensitive configuration to remain outside frontend code, user input to be validated, secure HTTPS communication where supported and a visible notice that generated information is for educational/research assistance. The repository follows a server-only configuration approach, provides an environment-variable example, validates question length and request structure, and includes a visible medical safety notice. Its prompts instruct the model not to diagnose, prescribe or invent sources and to direct potentially urgent situations toward appropriate professional or emergency care.

The current architecture also uses a server-side Supabase secret key and enables RLS in the migrations. These are useful controls, but they do not by themselves establish that the deployed system is secure. The team must verify authorization for every user-owned API operation, cookie and token handling, production secret configuration, database policies, log contents, document access, transport security and data retention. The SRS's privacy requirement also means that real patient records and identifiable health information should not be used in feasibility tests or demonstrations.

Medical safety is a particularly important technical constraint. A query classifier based on terms may miss urgent wording or misclassify a medication question. A structured response and disclaimer cannot guarantee that generated medical content is accurate. The project should remain an educational and research assistant, not a diagnostic or treatment system, and should not claim clinical validation.

**Assessment:** Basic security and safety mechanisms are present in the design and code. A full security audit, privacy assessment and clinical validation have not been established by the reviewed evidence.

### 4.1.10 Testing, deployment and maintainability

The repository includes Vitest tests, ESLint, TypeScript checking, a production build command, a Bun lockfile and Vercel-compatible Nitro configuration. The test execution log records successful CI runs for dependency installation, lint, unit tests and production build/type checking. It also records targeted tests for provider configuration, token expiry/signature helpers, conversation-store isolation, document extraction boundaries and health-endpoint behavior.

These records are useful evidence that the codebase can be built and that selected units and API contracts have been tested. They are not proof that all system requirements pass. The same log explicitly distinguishes automated checks from manual UI review, system integration, user acceptance, live-provider calls, Supabase-backed persistence, security scenarios and deployed route smoke tests. Those areas require separate evidence. The CP2 course outline specifically expects integration, UAT and edge-case testing, so these should remain part of the team's completion criteria.

The modular server-only files, provider abstraction, retrieval adapters and separate UI components support maintainability. The application can be developed locally and has a Vercel deployment configuration. Actual deployment readiness still depends on correct environment variables, database migrations, provider availability, monitoring and runtime smoke tests.

**Assessment:** The development and deployment toolchain is suitable for the capstone. Automated build/test evidence exists, but full end-to-end and deployed-environment verification must be completed and recorded separately.

### 4.1.11 Technical risks and mitigation

| Technical risk | Potential effect | Mitigation / required verification |
|---|---|---|
| Retrieval misses relevant or current research | Incomplete or misleading answers | Maintain a fixed biomedical query set; evaluate relevance and zero-result behavior; add sources only after reviewing access and usage terms. |
| AI output contains unsupported or incorrect claims | User may misunderstand medical information | Ground generation in retrieved context; preserve uncertainty and limitations; manually verify sample claims; retain the educational-use boundary. |
| Source list does not support each individual claim | Users may overestimate citation strength | Preserve passage-level provenance and develop claim-to-source mapping; do not describe response-level links as claim-level verification. |
| RAG corpus is limited to retrieved abstracts and guidance snippets | Incomplete evidence coverage | Disclose corpus scope; plan controlled ingestion of permitted full text only where rights and access allow; evaluate retrieval coverage. |
| Embedding API or model configuration changes | RAG indexing or retrieval may fail | Keep model/dimension settings aligned with database schema; test embedding failures; document migration steps and monitor provider changes. |
| External provider or research API outage/rate limit | Delayed or unavailable answers | Use bounded timeouts, graceful degradation and clear status messaging; test each provider and retrieval adapter independently. |
| Database or authorization misconfiguration | Data leakage or loss | Verify RLS policies, server-side privileged access, ownership checks, backups and live cross-user access tests. |
| Query router misses urgent or medication-related intent | Safety-first handling may not activate | Expand and test conservative routing rules with varied phrasing; retain safety instructions in generation and provide clear escalation guidance. |
| Differences between SRS and implementation documentation | Incorrect project claims and incomplete acceptance testing | Maintain requirement-to-code-to-test traceability; document approved scope changes and update diagrams/report to match the actual architecture. |
| Prototype tests are mistaken for production validation | Overstated reliability or clinical suitability | Separate unit, integration, UAT, security and clinical-validation claims; do not claim clinical validation from software tests. |

### 4.1.12 Technical feasibility conclusion

**Assessment: Technically feasible for the defined academic prototype, subject to the conditions below.**

The reviewed SRS, repository architecture and source code show that the project can be implemented using the team's existing web-development stack and available AI, biomedical retrieval and database technologies. The core workflow—natural-language query input, query routing, retrieval from public biomedical and health-information sources, optional RAG using embeddings and pgvector, structured AI response generation, and presentation of supporting source information—is represented in the current implementation.

The strongest technical evidence is the presence of modular frontend and server-side code, working integration points for PubMed/WHO/MedlinePlus, a configurable AI-provider layer, an optional Supabase/pgvector RAG pipeline, database migrations, source presentation components and recorded automated build/test results.

The conclusion is conditional rather than a claim of complete readiness. The RAG knowledge base is limited by the sources and text currently indexed; source lists do not yet establish claim-level citation verification; study-type labels are not a validated evidence-grading method; external services introduce availability and configuration dependencies; and full live database, end-to-end, authorization, deployment and user-acceptance verification must be evidenced separately. The implementation also differs from the SRS's proposed Express backend and should be documented consistently.

For CP2, the technically appropriate priority is to stabilize and verify the core educational research-assistance workflow, improve retrieval and source provenance, test safety and failure paths, and complete integration and acceptance testing for only the features included in the approved scope. Production clinical deployment, autonomous diagnosis or treatment, and claims of clinical accuracy are outside this feasibility conclusion.


## 4.2 Economic feasibility

Consider:

- Model/API usage costs.
- Hosting and database costs.
- Vector storage and document-processing costs.
- External API limits and subscription requirements.
- Development and maintenance effort.
- Free-tier restrictions and likely costs at increased usage.

Do not assume that a free tier is sufficient for production. Record pricing source and access date.

**Assessment:** Pending evidence.

## 4.3 Operational feasibility

Consider:

- Intended users and their workflows.
- Ease of use and accessibility.
- Required user training.
- Data availability and update frequency.
- Privacy, security and responsible-use requirements.
- Human review and limitations of AI-generated medical information.
- Support and maintenance responsibilities.

**Assessment:** Pending evidence.

## 4.4 Schedule feasibility

Compare the remaining scope with the team's available time, skills and resources.

| Work package | Estimated effort | Dependencies | Status |
|---|---|---|---|
| Requirements and feasibility study | To be estimated | Existing project requirements | In progress |
| Data-source and retrieval work | To be estimated | Source selection | Pending |
| Backend implementation | To be estimated | Architecture and APIs | Pending |
| Frontend implementation | To be estimated | Backend contracts and UI design | Pending |
| Integration and testing | To be estimated | Frontend and backend | Pending |
| Documentation and final demonstration | To be estimated | Stable implementation | Pending |

**Assessment:** Pending evidence.

## 4.5 Risks and mitigation

| Risk | Potential impact | Mitigation |
|---|---|---|
| Incorrect or unsupported AI-generated claims | Misleading information | Ground responses in traceable sources and clearly communicate uncertainty |
| Poor retrieval relevance | Incomplete or irrelevant evidence | Evaluate retrieval, tune chunking and ranking, and test with fixed queries |
| Citation mismatch | Reduced trust | Verify source metadata and map claims to retrieved passages |
| External API or model limits | Service interruption or increased cost | Track usage, provide fallbacks and estimate costs |
| Privacy or data exposure | Harm to users and project | Minimize data collection and avoid unnecessary sensitive data |
| Changing third-party services | Broken integrations or changed costs | Isolate integrations and document dependencies |

Add project-specific risks as they are identified.

## 4.6 Overall feasibility

[Complete only after the technical, economic, operational and schedule assessments have supporting evidence.]

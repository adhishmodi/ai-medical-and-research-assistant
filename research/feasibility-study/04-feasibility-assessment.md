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

### 4.2.1 Assessment basis and assumptions

This assessment uses the CP1 SRS engineering baseline, the current repository README and backend documentation, the package manifest and environment-variable template, the CP2 implementation plan, and the technical feasibility assessment in Section 4.1.

The reviewed project documents do not provide an approved project budget, vendor quotations, actual provider invoices, hosting bills, measured monthly usage, or a confirmed user-volume forecast. Therefore, a defensible total project cost or exact monthly operating cost cannot yet be calculated. This section identifies the cost categories, distinguishes required from optional services, and evaluates whether the architecture can be operated economically at capstone scale. Any future rupee estimates should be based on actual usage assumptions and current official pricing at the time of procurement.

The economic scope is an academic prototype for education and research assistance. It is not a cost estimate for a production clinical service, a large public deployment, or a service subject to formal clinical, regulatory and enterprise security requirements.

### 4.2.2 Development and software costs

The current application is built using React, TypeScript, TanStack Start, Vite, Nitro, Tailwind CSS and other JavaScript/TypeScript libraries. The repository uses Bun and includes Vitest, ESLint, Prettier and TypeScript checks. These are primarily open-source development tools and libraries; no paid IDE or proprietary development platform is identified as a mandatory dependency in the reviewed project documentation.

This reduces direct software licensing expenditure for the core application. It does not prove that every dependency has been independently audited for licence compatibility or that all development services will remain free. The team should retain dependency and licence records and review them before distribution or any commercial use.

The CP2 plan allocates work across frontend, backend/query routing, AI integration, retrieval, RAG/database, testing and integration. For a student capstone, this work is expected to be performed by the project team as part of academic coursework. No salary, contractor fee or external development quotation is documented. The team's time is therefore a real resource and opportunity cost even if it is not recorded as a cash payment. The project should not describe development as having zero cost solely because student labour is not paid.

**Assessment:** The software development stack is economically suitable for an academic prototype because it relies substantially on open-source tooling and existing team effort. A formal labour-cost figure cannot be assigned without agreed team hours and a valuation method.

### 4.2.3 AI model and embedding API costs

The backend supports a configurable provider chain for Gemini, OpenAI, Anthropic and Groq. The documented configuration requires a Gemini API key for live Gemini generation and the Gemini embedding workflow. Other provider keys are optional and enable additional generation providers. The RAG implementation uses the Gemini embedding API with a configured 768-dimensional vector schema.

These integrations avoid the need to train and host a foundation model, which would require substantially more infrastructure and specialist effort. However, external model calls are usage-based services and can create recurring or variable expenditure. Costs depend on the selected model, input and output token volume, request frequency, embedding volume, retries and provider pricing at the time of use. A provider's free quota, if available to the project, must not be treated as a permanent or guaranteed operating arrangement.

The application can use curated offline educational fallback responses when no AI provider is available. This improves resilience and allows some demonstration workflows without live generation, but the fallback is not equivalent to the full live AI research workflow. Likewise, disabling RAG removes persistent vector retrieval and embedding-related expenditure but does not remove the need for a configured live generation provider when live AI responses are required.

To control AI expenditure, the team should:
- Select one primary provider and model for the academic prototype instead of enabling every provider by default.
- Keep secondary providers disabled unless they are needed for comparative testing or resilience.
- Limit question length, retrieved context size, output length and repeated submissions.
- Avoid embedding the same source content repeatedly; retain the existing content-hash/idempotency behavior and monitor ingestion.
- Use synthetic test sets and mocked provider responses for routine automated tests rather than making live billable requests in every test run.
- Record request counts, approximate token usage, embedding calls and provider/model identifiers without logging secrets or unnecessary sensitive content.
- Configure provider spending alerts or usage controls where the provider makes them available.

**Assessment:** AI generation and embedding are technically accessible through the existing architecture, but their cash cost is variable and cannot be quantified from the repository alone. Live API use should be treated as a budgeted operating expense, not assumed to be free.

### 4.2.4 Database, vector storage and document storage costs

The application uses Supabase PostgreSQL and pgvector for optional persistent RAG. The repository contains migrations for medical documents and chunks, vector similarity search, and CP2 platform data such as application users, conversations, messages, uploaded documents and audit logs. The backend documentation makes Supabase configuration conditional for persistent RAG, while the README notes that the current health/readiness endpoint expects Gemini and Supabase configuration together.

Supabase can reduce infrastructure-management work by providing a managed database service, but the chosen service plan, storage, database compute, network transfer, backups and usage limits determine actual cost. No Supabase invoice, selected plan or production usage measurement is included in the project records. The optional nature of RAG provides a way to keep the initial prototype smaller: the application can continue using live source retrieval when persistent pgvector storage is not configured, although the full RAG workflow will not be available.

Document upload and persistence modules may add storage and processing requirements if included in the approved scope. The reviewed documentation does not establish a production object-storage arrangement or a measured document-storage volume. The team should avoid storing unnecessary user or health data and should not incur storage expenditure for features outside the approved academic scope.

**Assessment:** A managed PostgreSQL/pgvector service is a practical option, but its recurring cost depends on the selected plan and actual resource consumption. Persistent RAG and document storage should be enabled only where they contribute to an approved requirement and can be supported within the available budget.

### 4.2.5 Hosting, deployment and development infrastructure

The repository is configured for Vercel-compatible deployment through the TanStack Start/Nitro stack. It also uses GitHub for version control and GitHub Actions for automated quality checks. These services reduce the need for the team to purchase and administer a dedicated application server for a small demonstration.

However, the repository does not identify a confirmed hosting plan, domain purchase, billing account, production traffic level or actual hosting expenditure. Hosting plans can impose limits on compute, build execution, bandwidth, function execution and other usage. A free or student-access tier, if the team qualifies for one, should be treated as conditional and subject to the provider's current eligibility and limits. The same applies to CI minutes and build-resource allowances.

A custom domain is useful but not essential if the project can be demonstrated using the deployment platform's assigned URL. A dedicated always-on server, paid monitoring suite or separate managed cache is not established as a requirement for the current prototype.

**Assessment:** The existing Vercel/GitHub workflow is appropriate for a small academic deployment. The actual hosting and CI cost must be confirmed from the project accounts and expected usage before public or sustained operation.

### 4.2.6 Biomedical data sources and external services

The current retrieval workflow uses PubMed/NCBI, WHO and MedlinePlus. The repository does not document a paid subscription to these services as a prerequisite for the prototype's current public-source retrieval path. This avoids the need to purchase a proprietary biomedical literature database solely to demonstrate the basic workflow.

Nevertheless, the team must not assume that every underlying article, abstract, publisher page or full-text document is freely accessible or reusable. Some publications may be paywalled or subject to copyright and licence restrictions. API policies, rate limits, attribution requirements and permitted reuse must be respected. If the project later adds commercial literature databases, publisher APIs, licensed full text or paid indexing services, those would introduce additional costs and contractual dependencies.

**Assessment:** The currently documented public-source strategy limits the need for paid data subscriptions at prototype scale. Broad commercial database coverage and unrestricted full-text access are not included in this economic conclusion.

### 4.2.7 Hardware and other project resources

The system is a browser-based web application using cloud AI and optional managed database services. The reviewed architecture does not require the team to purchase a dedicated GPU server or train a large language model locally. Development and testing can be performed using ordinary developer computers capable of running the project's JavaScript/TypeScript toolchain, together with an internet connection and supported browser.

The actual hardware specifications and availability of team-owned laptops, test devices and internet access have not been independently documented in the repository evidence reviewed for this assessment. If existing devices are sufficient, no additional hardware purchase may be necessary for the prototype; that is an assumption to confirm with the team, not a verified zero-cost finding. A dedicated test phone, upgraded laptop, external storage or backup connectivity would be additional costs only if existing resources prove insufficient.

**Assessment:** Specialized AI hardware is not required by the current cloud-based architecture. Hardware expenditure is likely avoidable if existing team devices and internet access meet the development and demonstration requirements, but availability should be confirmed.

### 4.2.8 Ongoing maintenance and scalability costs

Even after initial implementation, the project may incur recurring costs for model and embedding requests, database compute and storage, application hosting, bandwidth, monitoring, domain renewal and developer maintenance. External API changes may require engineering effort to update integrations and retest the application. Database backups, dependency updates, security fixes and test execution also require time and resources.

At low academic usage, the team can limit expenditure by restricting access to demonstrations, using a single model provider, keeping RAG optional, avoiding unnecessary document retention and monitoring usage. As query volume, indexed content and concurrent users increase, model calls, embedding generation, database resources and hosting consumption may rise. Higher usage can also require stronger monitoring, backups, reliability controls and support processes that are not part of the current prototype cost baseline.

The project should therefore distinguish three operating scenarios:

| Scenario | Included capabilities | Main cost exposure |
|---|---|---|
| Minimal academic demonstration | Core web app, public-source retrieval, one live AI provider, curated fallback; persistent RAG disabled if not required | Primary AI API usage, hosting if deployed, development/internet resources |
| RAG-enabled capstone prototype | Minimal scenario plus Gemini embeddings and Supabase pgvector persistence | AI generation, embedding requests, Supabase database/storage/compute and hosting |
| Expanded multi-user or production service | Higher traffic, persistent accounts/history/documents, stronger monitoring, backups and support | Increased model/API usage, database and storage capacity, hosting, operational support, security and compliance work |

These scenarios describe cost drivers, not measured prices or confirmed project commitments. The project should remain within the first or second scenario unless additional requirements and budget approval justify expansion.

### 4.2.9 Economic risks and cost-control measures

| Economic risk | Potential financial effect | Cost-control measure |
|---|---|---|
| High or unpredictable model/API usage | Variable bills increase with questions, output length and retries | Set usage budgets/alerts where available; limit input/output; monitor request and token counts; use one primary provider. |
| Embedding repeated or unnecessary content | Avoidable embedding charges and database growth | Preserve content-hash deduplication; ingest only useful evidence; test with mocks and synthetic fixtures. |
| Managed database plan or resource limits exceeded | Upgrade charges or service interruption | Monitor storage, compute and network usage; keep RAG optional; remove redundant test data under a documented retention policy. |
| Hosting or CI free-tier allowance changes | Unexpected charges or interrupted deployment | Confirm current account limits; monitor build/runtime usage; retain local development and test instructions. |
| Paid full-text or commercial data source becomes necessary | Subscription, licensing or API fees | Prioritize currently configured public sources; confirm access rights and cost before integrating paid services. |
| Provider price or model changes | Higher unit cost or integration maintenance | Keep provider abstraction; review current pricing before changing models; regression-test alternatives rather than switching blindly. |
| Scope expands beyond capstone requirements | More development time, storage and service usage | Use approved scope and phase gates; defer advanced features until core workflow is complete and funded. |
| Team hardware or internet is insufficient | Unplanned equipment/connectivity purchase | Confirm existing devices and connectivity before committing to additional purchases. |
| Ongoing maintenance is underestimated | Unfunded work after demonstration | Document ownership, setup, environment variables, backups and maintenance tasks; limit unsupported production commitments. |

### 4.2.10 Economic feasibility conclusion

**Assessment: Economically feasible for a controlled academic prototype, provided variable cloud/API usage is monitored and the project does not assume that free tiers or student credits will remain available.**

The project uses a largely open-source application stack and an existing student development team, which limits direct software licensing and external development expenditure. Its current architecture also avoids the need to train or host a foundation model locally. Public biomedical and health-information retrieval sources provide a practical starting point without a documented requirement to purchase a commercial literature database. Optional RAG means that persistent vector storage can be enabled only when it is needed for the approved demonstration scope.

The main unavoidable or potentially recurring cash cost for a live AI-enabled deployment is external model usage. A RAG-enabled setup adds embedding requests and managed database resources; a deployed application may add hosting, bandwidth, domain and CI usage costs. These costs depend on provider, plan, model, request volume and storage, and the project records reviewed do not contain enough billing or usage data to provide a reliable total in INR.

For the capstone, the recommended cost-control approach is to use one primary AI provider, retain the curated fallback, use public-source retrieval, enable Supabase/pgvector only when required, keep automated tests mocked where possible, and monitor actual service usage. Before any sustained public deployment, the team should confirm provider pricing, hosting and database plans, free-tier eligibility and limits, and the available project budget using current official account information.

This conclusion does not imply that the system is cost-free or that the same arrangement would be economically suitable for a production clinical service. Commercial deployment, licensed literature access, high-volume usage, formal security/compliance work and ongoing operational support would require a separate budget assessment.


## 4.3 Operational feasibility

### 4.3.1 Assessment basis and scope

This assessment uses the CP1 SRS engineering baseline, the prototype specification, the CP2 implementation and testing plan, the current repository documentation, and the recorded test execution evidence. The CP1 SRS identifies medical students, researchers, healthcare professionals, academicians and an administrator as intended user groups. The narrower prototype specification also identifies students, researchers and general healthcare-information seekers as users of the initial question-and-answer workflow.

The CP2 plan defines operational completion in practical terms: the approved scope should work end-to-end, the frontend and backend services should integrate, safety and source-grounding should be enforced, tests should be recorded, known limitations should be disclosed, and another team member should be able to set up and run the repository from a clean checkout.

The evidence reviewed is primarily repository and engineering documentation. A successful automated build or unit-test run is not equivalent to observed usability, user acceptance, live-service reliability or a completed operational handover. No independent user-study results, accessibility audit, faculty acceptance record or formal support arrangement was found in the reviewed records. The conclusion is therefore limited to operation as a controlled academic prototype, not as a continuously supported public or clinical service.

### 4.3.2 Intended users and operational workflows

The project's principal workflow is straightforward and suitable for a browser-based educational assistant:

1. A user opens the application and reviews its purpose and educational-use boundary.
2. The user enters a medical or biomedical research question.
3. The server validates the input and classifies the query.
4. The application retrieves relevant material from the configured biomedical and trusted health-information sources, with optional vector retrieval when RAG is configured.
5. An available AI provider generates a structured response using the retrieved context.
6. The interface presents the response, supporting sources and safety information.

This workflow aligns with the prototype specification and the documented backend request flow. It can support learning, initial literature discovery and general understanding of medical topics. It does not establish that every user group or every SRS-listed module is operational. In particular, the prototype specification excludes several advanced or secondary capabilities from its initial scope, while the CP2 plan makes account, conversation-history, document and administrator modules conditional on the approved scope and implementation evidence.

The application should therefore be presented around the verified core question-to-answer workflow. Registration, persistent history, document analysis, administrator functions and other secondary screens should not be represented as available services unless their backend behavior and authorization have been verified and accepted.

**Assessment:** The core workflow is operationally coherent and appropriate for an academic educational/research assistant. The broader SRS user and module scope requires explicit scope control and feature-by-feature verification.

### 4.3.3 Ease of use, accessibility and user experience

A natural-language question interface reduces the need for users to learn a specialist search syntax. Structured answers and source links can help users move from a general explanation to the underlying evidence. The project's UI plan also calls for distinct answer and evidence areas, visible safety messaging, and clear loading, empty, error, retry and no-evidence states.

These are appropriate usability choices, but design requirements are not proof that the interface has passed usability testing. The test inventory lists the principal UI scenarios—including opening the dashboard, submitting questions, displaying long answers, inspecting sources, handling loading and errors, using follow-up questions and reviewing responsive layouts—as NOT RUN. Keyboard-only navigation, focus visibility, accessible labels and status announcements are also planned checks rather than completed accessibility findings.

The CP2 plan requires review on mobile, tablet and desktop, and includes keyboard navigation and accessibility checks. Until those checks are executed and recorded, the team should not claim that the product is fully accessible, consistently responsive or validated with representative users.

Recommended operational actions are to:
- Conduct a short task-based review with representative student/research users using synthetic questions.
- Verify that users can distinguish generated explanations from retrieved evidence and can open the matching source.
- Test empty input, long answers, slow requests, no-result responses, provider errors and retry behavior.
- Review mobile/tablet/desktop layouts, keyboard-only use, visible focus, form labels, contrast and status announcements.
- Record findings, defects, reviewer role, tested commit and retest evidence in the testing workspace.

**Assessment:** The proposed interaction is suitable for the intended prototype, but actual ease of use, responsive behavior and accessibility remain unverified until the planned UI and user-acceptance checks are completed.

### 4.3.4 User training and onboarding

The core workflow is intentionally simple enough that extensive end-user training should not be necessary for a controlled demonstration. Users should nevertheless receive a short orientation covering how to submit a question, interpret the structured response, inspect source links, understand when no evidence was found, and respond to errors.

Because this is a medical-information application, onboarding must also explain that the output is educational/research assistance only. It is not a diagnosis, prescription or substitute for professional care. Users should be told to verify important information against the original sources and consult qualified healthcare professionals for personal medical decisions. Potentially urgent situations must be directed toward appropriate professional or emergency care rather than treated as routine chatbot questions.

Developer/operator onboarding is more substantial than end-user onboarding. The README and BACKEND documentation describe the Bun-based setup, server-side environment variables, optional Supabase configuration, quality checks and deployment approach. The CP2 handover criterion requires another team member to be able to configure, test and start the application from a clean checkout. That handover should be demonstrated and recorded rather than inferred from the existence of setup instructions.

**Assessment:** Basic end-user orientation should be sufficient for the core academic workflow. A documented and demonstrated technical handover is still required for team operation and continuity.

### 4.3.5 Data availability, freshness and external-service dependence

The current retrieval workflow uses PubMed/NCBI for bibliographic records and abstracts, and WHO and MedlinePlus for trusted health information. Optional Supabase pgvector retrieval can provide additional context from content indexed by the application. This gives the prototype a practical starting set of biomedical and public-health sources without requiring the team to maintain a complete medical literature database.

Operationally, these sources are external dependencies. Their availability, response time, API policies, rate limits, metadata completeness and content updates are not controlled by the project team. The reviewed project records do not establish a service-level agreement, guaranteed update interval, complete literature coverage or unrestricted full-text access. The RAG ingestion path indexes retrieved abstracts and trusted-source descriptions; it is not a comprehensive continuously updated full-text biomedical corpus.

The team should:
- Retain source title, stable identifier and URL where available, and preserve provenance through retrieval and display.
- Handle upstream timeouts, rate limits, empty results, missing metadata and unavailable source links transparently.
- Avoid claiming that the search covers all publications or that every paper's full text is accessible.
- Review source/API guidance and any applicable reuse or attribution conditions.
- Re-evaluate indexed content and ingestion behavior when source records or retrieval logic change.
- Distinguish the absence of retrieved evidence from evidence that a claim is false.

**Assessment:** The selected sources are suitable for a prototype, but service continuity, update cadence and literature coverage depend on external providers and require transparent failure handling.

### 4.3.6 Privacy, security and responsible operation

The project's documented operating boundary is educational and research assistance. The prototype specification explicitly excludes autonomous diagnosis, prescribing, individualized certainty and instructions to start, stop or change prescription medication. The application should direct potentially urgent questions toward appropriate professional or emergency care.

The repository documents server-side storage of provider credentials, input validation, a visible safety notice, structured response checks and database Row Level Security migrations for the Supabase-backed components. These controls support responsible operation, but the reviewed test records do not establish that all deployed authorization paths, database policies, session behavior, logs, document access and cross-user boundaries have passed a complete security test.

The testing workspace explicitly requires synthetic test data and prohibits real patient records or identifiable health information in tests and evidence. This is an appropriate operational rule for the capstone. It should also apply to demonstrations, screenshots, issue reports and shared logs. The team should avoid collecting or retaining personal health information that is not necessary for the approved prototype.

Before any broader use, the team should verify production secret configuration, server-side authorization, data retention/deletion behavior, logging practices, database access policies and transport security. Any account, history or document functionality must be checked for user ownership and cross-user access denial before it is enabled for real users.

**Assessment:** The project has a clear educational safety boundary and documented baseline safeguards. Operational use should remain restricted to synthetic or non-sensitive demonstration data until privacy and security checks are completed and recorded.

### 4.3.7 Human review and limitations of AI-generated information

AI-generated medical information can be incomplete, outdated, misleading or incorrect even when a response is well structured and accompanied by sources. Retrieved-source presence does not by itself prove that every answer claim is supported by the cited material. The technical assessment also identifies that the current response assembly provides response-level source support rather than verified sentence-by-sentence claim attribution, and that study-type labels are heuristic rather than a validated evidence-grading system.

Users must therefore remain responsible for checking important claims against the original publications and authoritative guidance. The application must not be used as an autonomous clinical decision system or as a replacement for a qualified healthcare professional. A human reviewer should inspect a representative sample of generated answers and their sources during project testing, with special attention to urgent questions, medication requests, conflicting evidence, weak evidence and unsupported claims.

The CP2 acceptance plan includes expected scenarios for ordinary medical questions, research questions, citation opening, missing RAG evidence, urgent queries, medication-change requests and service outages. Those expected outcomes are test criteria; they must not be described as passed until actual execution evidence is recorded.

**Assessment:** Human review and clear user-facing limitations are essential operating controls. The current evidence does not support unsupervised clinical use or claims of clinical accuracy.

### 4.3.8 Support, maintenance and team responsibilities

The CP2 implementation plan assigns primary responsibilities across frontend/chat/evidence UI, backend/query routing, AI provider integration, biomedical retrieval, RAG/database, test automation and integration/release. It also requires shared QA responsibility, cross-review by team members and faculty-guide review of scope, milestones, safety and acceptance evidence.

This division provides a reasonable basis for student-team operation. It does not identify a named post-submission support team, service desk, response-time commitment, long-term maintainer or confirmed hosting/account owner. The team should assign a primary and backup owner for deployment credentials, provider configuration, database migrations, issue triage and repository handover before the final demonstration.

Ongoing operational tasks include:
- Maintaining dependencies and the Bun lockfile.
- Keeping server-side environment variables valid and private.
- Monitoring provider availability, usage limits and external-source failures.
- Reviewing and applying database migrations when approved.
- Running lint, automated tests, type checks and production builds after changes.
- Recording defects, known limitations, fixes and retest evidence.
- Reviewing deployment health and runtime behavior rather than relying only on a successful build.
- Documenting setup, recovery and handover steps for another team member.

The test execution records provide evidence of successful automated quality gates and a Vercel build reaching READY. They also explicitly state that these results do not prove manual UI review, system integration, user acceptance, live-provider behavior, Supabase-backed persistence, security scenarios or a successful deployed-route smoke test. The Vercel route/health smoke test is recorded as blocked/not executed in the reviewed evidence. Consequently, the team should not claim full operational readiness based on CI or deployment build status alone.

**Assessment:** Responsibilities and maintenance activities are defined at a workstream level and are manageable for a capstone team. Long-term support ownership and full deployed-environment verification remain to be confirmed.

### 4.3.9 Operational risks and mitigation

| Operational risk | Effect on users or team | Mitigation |
|---|---|---|
| Users mistake generated content for personal medical advice | Unsafe reliance on unverified output | Keep the educational-use boundary visible; prohibit diagnosis/prescribing claims; direct urgent cases to professional or emergency care. |
| AI response is inaccurate or weakly supported | Misunderstanding or incorrect research conclusions | Display retrieved sources and limitations; encourage original-source review; manually inspect representative outputs; avoid claiming claim-level verification. |
| External retrieval or model provider is unavailable | Delayed, incomplete or unavailable responses | Handle timeouts and errors clearly; retain a clearly identified curated fallback where appropriate; test outage behavior. |
| Search returns no, outdated or irrelevant evidence | User may infer unsupported certainty | Show honest no-evidence/partial-evidence states; preserve source metadata; test retrieval relevance and freshness. |
| Users cannot navigate or interpret the interface | Reduced adoption and task completion | Conduct task-based UAT; improve labels, loading/error states, responsive layout and accessibility based on recorded findings. |
| Sensitive data is entered or retained | Privacy exposure and additional security obligations | Use synthetic data for tests/demos; minimize collection and retention; verify access controls and logs before enabling user-specific modules. |
| Credentials or privileged database access are misconfigured | Service interruption or unauthorized access | Keep secrets server-side; use approved environment-variable stores; review access policies and rotate exposed credentials. |
| Team member leaves or becomes unavailable | Delays in deployment, fixes or demonstration | Maintain setup documentation, cross-review modules and assign primary/backup owners; demonstrate clean-checkout handover. |
| Deployment builds but runtime routes are not verified | Application may fail during demonstration | Complete a deployed home-route and health/API smoke test; record URL, commit, actual result and evidence. |
| Scope expands beyond team capacity | Incomplete core workflow and maintenance burden | Follow approved P0/P1/P2 scope and phase gates; defer optional modules until the core workflow passes acceptance. |

### 4.3.10 Operational feasibility conclusion

**Assessment: Operationally feasible for a controlled academic prototype, subject to completion of user-acceptance, usability, accessibility, security and deployed-runtime verification.**

The core browser-based question-and-answer workflow has a defined user journey, a documented technical setup, configured biomedical and trusted health-information retrieval, structured AI response generation, source presentation and an explicit educational safety boundary. The CP2 plan also identifies workstream responsibilities, test scenarios, maintenance tasks and a clean-checkout handover criterion. These factors make the project practical to operate and demonstrate within a supervised student capstone when its scope is kept to the core educational/research workflow.

The conclusion is conditional because the available evidence does not establish completed user acceptance, representative-user usability, accessibility review, full system integration, live-provider reliability, Supabase-backed persistence, complete security testing or a successful deployed-route smoke test. Some secondary SRS modules are conditional or outside the initial prototype scope, and the project has no documented long-term support service or post-submission maintenance commitment. External AI and biomedical information services also introduce availability, rate-limit and freshness dependencies.

For the current capstone, the team should use synthetic/non-sensitive demonstration data, provide a short user orientation, retain visible medical-safety messaging, assign primary and backup technical owners, complete the outstanding manual and deployed-environment tests, and record the results before describing the application as ready for user acceptance or final demonstration. This operational conclusion does not establish suitability for clinical practice, production healthcare workflows or unsupervised use.

## 4.4 Schedule feasibility

### 4.4.1 Assessment basis and scheduling assumptions

This assessment uses the CP1 SRS engineering baseline, the CP2 implementation and testing plan, the current repository state, the test case inventory and the dated test execution records. The CP2 plan defines an ordered implementation path from repository baseline and requirements traceability through backend safety, trusted-source retrieval, RAG, AI response assembly, frontend/accessibility, optional secondary modules, integration, acceptance testing and handover.

The repository is no longer at a blank-project or initial-prototype stage. It contains the principal application architecture, retrieval and AI integration modules, frontend workflow, database/RAG implementation and an expanding automated test suite. The testing workspace records successful automated quality gates and passing evidence for UNIT-001–UNIT-005 and API-001–API-012. The latest detailed Phase B summary reports 74 passing tests across 19 files. This is meaningful progress, but it does not mean all CP2 exit gates have been met.

Important remaining evidence includes UI usability and accessibility checks, complete end-to-end integration under the intended deployment configuration, the Vercel home-route and health-endpoint smoke test, selected live-provider and database behavior, security review, user acceptance, defect retesting and clean-checkout handover. The test records explicitly identify CI-005 as blocked pending authorized manual runtime access. Several extended API subcases also remain follow-up work.

No approved academic submission date, current team availability by week, individual work-hour allocation or confirmed remaining faculty-review dates are recorded in the evidence reviewed. Therefore, this section provides **remaining effort estimates in person-days**, not calendar commitments. One person-day means approximately one working day of focused effort by one team member. Estimates are planning ranges, not measured historical effort or a promise of completion by a particular date. They assume the existing implementation is retained and only defects or gaps discovered during verification are addressed; a major scope change would require re-estimation.

### 4.4.2 Current schedule position

| Work package | Evidence-based position | Schedule implication |
|---|---|---|
| Requirements and feasibility baseline | CP1 SRS baseline, prototype specification, comparative study and technical/economic/operational assessments are documented. Detailed requirement-to-test traceability still needs final confirmation. | Initial analysis is substantially complete; confirm traceability and freeze P0 scope rather than restarting requirements work. |
| Repository and environment baseline | Bun lockfile, CI workflow, environment documentation and Vercel build pipeline have recorded passing checks. | Baseline setup is substantially complete; retain a clean-checkout verification as a release task. |
| Backend, query routing and AI integration | Core server, routing, provider configuration and response-validation code exist. Automated unit/API coverage has passing execution records. | Primarily verification, remaining edge cases and integration fixes; not a fresh implementation estimate. |
| Biomedical retrieval and evidence | PubMed/NCBI, WHO and MedlinePlus retrieval modules and source handling exist. The CP2 plan still requires manual source spot-checks and end-to-end provenance verification. | Complete focused retrieval/citation checks and resolve any observed defects. |
| RAG and database | Supabase/pgvector migrations and RAG modules exist; several RAG and embedding checks are automated. Live configured database behavior and all failure scenarios are not established by the CI results alone. | Verify configured and unconfigured paths, provenance, access policies and failure handling. |
| Frontend and accessibility | Core interface exists, but the UI test inventory lists core workflow, responsive, keyboard and accessibility scenarios as NOT RUN. | A distinct manual UI review and representative-user acceptance session remain necessary. |
| Integration and runtime verification | Automated API tests exist, but full UI-to-server-to-retrieval-to-provider/database integration is not proven by unit/API tests. CI-005 remains BLOCKED. | Runtime access and configuration are critical dependencies; perform smoke and end-to-end checks before acceptance. |
| Stabilization, documentation and handover | Setup and technical documentation exist; the CP2 plan requires another team member to set up, test and run from a clean checkout. | Final regression, issue closure and demonstrated handover remain release activities. |

### 4.4.3 Estimated remaining effort

The following ranges estimate the work still needed to produce a defensible academic demonstration and handover from the current repository baseline. Some tasks can proceed in parallel, but integration, acceptance and final release depend on earlier checks.

| Remaining work package | Estimated effort (person-days) | Dependencies | Current status |
|---|---:|---|---|
| Confirm P0 scope, requirement/test traceability and owners | 0.5–1 | Existing SRS, CP2 plan and test inventory | Partially documented; final review required |
| Manual UI workflow, responsive layout and accessibility review | 1–2 | Stable preview or approved test environment; synthetic test questions | Planned; UI cases remain NOT RUN |
| Live runtime smoke test (home route and /api/health) | 0.5–1 | Authorized access to the Vercel deployment and correct environment configuration | BLOCKED pending authorized manual access |
| End-to-end integration across UI, server, retrieval, AI and optional RAG | 1–2 | Runtime environment, valid provider configuration and Supabase configuration if RAG is included | Not fully evidenced; execute and record |
| Retrieval, citation and medical-safety spot checks | 1–2 | Fixed synthetic query set and accessible original source records | Automated foundations exist; manual review remains |
| Security/privacy and data-isolation review of deployed configuration | 1–2 | Access to approved test accounts/configuration; synthetic data | Partial automated coverage; full review not evidenced |
| Defect correction, regression and final build | 1–2 | Findings from UI, integration, retrieval and security checks | Conditional on findings; automated regression baseline exists |
| User acceptance, faculty review and clean-checkout handover | 1–2 | Stable candidate, acceptance scenarios, setup documentation and available reviewers | Pending recorded acceptance/handover evidence |
| **Estimated remaining effort before contingency** | **7–13** |  |  |
| Contingency allowance (approximately 20–25%) | **1.5–3** | Depends on defect severity and external-service behavior | Planning reserve |
| **Indicative total remaining effort** | **8.5–16 person-days** |  | **Estimate, not a committed calendar duration** |

The estimate excludes new feature development outside the approved P0 scope, substantial architecture changes, formal regulatory/compliance certification, clinical validation, paid external audits and long-term production operations. If these are added to scope, both effort and schedule must be revised. The range also assumes that the required deployment and provider accounts remain accessible; blocked access can extend elapsed calendar time even when the direct effort is small.

### 4.4.4 Dependencies and critical path

The main schedule dependencies are:

1. **Scope and traceability:** agree which P0 requirements must be demonstrated and map each to implementation and test evidence. P1 modules should be included only if explicitly required and already within the approved scope.
2. **Environment availability:** confirm authorized access to the deployed preview, server-side provider configuration and Supabase project if persistent RAG is part of the demonstration. The blocked CI-005 check must be resolved or explicitly recorded as a limitation.
3. **Manual verification:** complete UI, retrieval/citation, safety and integration checks using synthetic data. Automated test success cannot replace these activities.
4. **Defect correction and regression:** fix critical findings, rerun affected tests and retain both failure and retest records.
5. **Acceptance and handover:** obtain reviewer feedback, document accepted limitations, demonstrate clean-checkout setup and freeze a stable candidate.

The critical path is therefore **authorized runtime access → end-to-end integration and manual verification → defect correction/regression → acceptance/faculty review → handover and final demonstration**. Work such as documentation review and test-case preparation can proceed in parallel, but final acceptance should not be scheduled before critical runtime and safety findings are resolved.

External PubMed/NCBI, WHO, MedlinePlus, AI-provider and Supabase availability may affect the elapsed time for integration tests. The team should prepare deterministic fixtures and clearly labeled fallback scenarios so that external outages do not prevent all testing; however, mocked tests must not be presented as proof of live-service behavior.

### 4.4.5 Schedule risks and mitigation

| Schedule risk | Potential schedule impact | Mitigation |
|---|---|---|
| Vercel preview remains inaccessible for manual smoke testing | Runtime verification and acceptance cannot be closed | Arrange authorized browser access early; record the exact deployment, commit, home-route result and health response. |
| Live provider or Supabase configuration is incomplete | End-to-end integration is delayed or cannot be reproduced | Confirm environment ownership and configuration before the integration window; never place secrets in repository evidence. |
| UI/accessibility issues are discovered late | Rework affects frontend and acceptance milestones | Perform the manual UI review before the final stabilization window; prioritize critical usability and safety defects. |
| Retrieval or citation mismatches are found | Evidence workflow requires correction and retesting | Use a fixed representative query set and verify source records against their original destinations. |
| External APIs are rate-limited or unavailable | Manual tests become intermittent | Use controlled fixtures for repeatable tests and schedule a separate live-provider verification when services are available. |
| Optional features expand the scope | P0 work and testing are displaced | Freeze the approved demonstration scope; defer P1/P2 work unless formally approved with revised effort. |
| Defects require more work than the estimate | Final review or handover is compressed | Retain the contingency reserve; fix safety, privacy, data-integrity and core-workflow issues before cosmetic enhancements. |
| Team member availability or reviewer schedules change | Parallel work and acceptance are delayed | Confirm individual availability, assign backup owners and book faculty/user review before the final week. |
| Handover is left until the end | Setup failures surface during demonstration | Conduct a clean-checkout handover rehearsal before the final release gate. |

### 4.4.6 Schedule feasibility conclusion

**Assessment: Schedule-feasible for completion as a controlled academic prototype, provided the team freezes the P0 scope, secures the remaining test environment access and reserves sufficient time for manual verification, defect correction and acceptance.**

The project has already progressed beyond initial requirements analysis and core implementation. The repository contains the main application components, retrieval and AI integrations, optional RAG/database support, deployment configuration and a substantial automated test baseline. The recorded passing unit and API cases reduce the amount of foundational implementation work still required.

The remaining work is concentrated in verification and release readiness rather than building the entire system from scratch. Based on the current evidence, approximately **8.5–16 person-days** is a reasonable planning range for the remaining focused verification, remediation, acceptance and handover activities, including a contingency allowance. This is an estimate only. The project records do not provide enough information about team availability, concurrent assignments or the official submission deadline to convert it into a reliable calendar finish date.

The most important schedule dependency is access to the deployed runtime for the blocked smoke test, followed by complete end-to-end and manual UI verification. If that access is delayed, or if testing reveals significant safety, security or integration defects, the schedule may extend beyond the estimate. The team should prioritize the P0 question-to-answer and source-verification workflow, defer optional modules, parallelize independent reviews, and protect time for regression and faculty/user acceptance rather than using the entire remaining period for new features.

Accordingly, the schedule is **conditionally feasible for the academic capstone scope**, not guaranteed by the current CI status and not a schedule estimate for a production clinical service. A calendar commitment should be set only after the team confirms each member's available hours and the institution's final submission/demo date.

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

**Overall assessment: Feasible with conditions for a controlled academic prototype.**

The technical, economic, operational and schedule assessments each support proceeding within the defined capstone scope. The repository contains the principal application components, biomedical retrieval and AI integrations, optional RAG/database support and a substantial automated test baseline. The project can be developed and demonstrated using the existing student-team and cloud-service approach, provided variable API and hosting usage is monitored.

This is a conditional assessment, not a declaration of full readiness. The remaining conditions include authorized deployed-runtime smoke testing, complete end-to-end integration, representative retrieval and citation checks, live database and access-control verification, safety and failure-path testing, UI/accessibility review, user acceptance, defect retesting and clean-checkout handover. CI-005 remains blocked pending authorized manual runtime access in the reviewed test evidence.

The recommended approach is to freeze the P0 educational research-assistance workflow, use synthetic/non-sensitive data, retain transparent source provenance and medical-safety messaging, and defer optional modules until the core workflow passes its acceptance gates. No clinical validation, production readiness, regulatory compliance, diagnostic accuracy or patient-care suitability is established by this feasibility study.

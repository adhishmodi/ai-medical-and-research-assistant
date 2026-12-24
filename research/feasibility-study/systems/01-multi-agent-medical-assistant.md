# System Evaluation: Multi-Agent Medical Assistant

## 1. System Information

| Attribute | Details |
|---|---|
| System Name | Multi-Agent Medical Assistant |
| Repository | https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant |
| Developer / Maintainer | Souvik Majumder (as identified in the repository citation and profile links) |
| System Category | Open-source, AI-powered multi-agent medical assistant project |
| Evaluation Date | 24 December 2026 |
| Evaluation Type | Desk research and source-code review through GitHub; no local installation or runtime testing |
| Evaluated By | Project Team |
| License | Apache License 2.0 (as stated in the repository README) |
| Repository Version Reviewed | Default branch `main`; README describes the v2.1-era document-processing update |

**Evaluation boundary:** The team inspected the public repository README, agent documentation, configuration, dependency list, application entry point and selected implementation modules directly on GitHub. The repository was not cloned or downloaded, dependencies were not installed, and the application was not executed. Therefore, all feature descriptions below are classified as **repository-documented** or **source-code-observed**. They are not hands-on product test results.

## 2. Purpose of the System

The Multi-Agent Medical Assistant is an open-source project intended to demonstrate an AI-powered medical chatbot for medical information, research assistance, medical-image analysis and patient interaction. Its README describes an architecture combining large language models, computer-vision models, retrieval-augmented generation (RAG), web search, voice interaction and human review.

The project is particularly relevant to this feasibility study because it combines several technologies that are also relevant to our capstone: conversational medical question answering, document retrieval, vector search, research-oriented responses and source references.

However, the repository describes a developer-oriented application that must be configured and run by the user. It is not presented as a hosted research platform with an immediately accessible public search interface. Its capabilities depend on local setup, model files, API credentials and ingested documents.

## 3. Technologies and Architecture

### 3.1 Technology Stack

The following technologies are identified in the repository README, configuration and dependency file.

| Component | Technology / Tool | Role described or visible in source |
|---|---|---|
| Programming language | Python 3.11+ | Main application language |
| Backend framework | FastAPI | HTTP API and application server |
| Agent orchestration | LangGraph | Graph-based routing and coordination of specialized agents |
| LLM application framework | LangChain | Model integration, prompts, tools and guardrail chains |
| Language model | Azure OpenAI; GPT-4o is named in development configuration/comments | Conversation, routing, query expansion and response generation |
| Embeddings | Azure OpenAI Embeddings; `text-embedding-ada-002` shown in README configuration example | Dense vector representation of document chunks |
| Vector database | Qdrant | Local vector storage and hybrid retrieval |
| Sparse retrieval | Qdrant BM25 via FastEmbedSparse | Keyword-oriented sparse retrieval |
| Document parsing | Docling | PDF parsing and extraction of document structure, tables and images |
| Reranking | Sentence Transformers CrossEncoder, configured as `cross-encoder/ms-marco-TinyBERT-L-6` | Reranking retrieved document chunks |
| Medical image processing | PyTorch, TorchVision, OpenCV, scikit-image and related packages | Medical image classification and segmentation |
| Web search | Tavily Search | Retrieval of current web information |
| Voice services | ElevenLabs API | Speech-to-text and text-to-speech |
| Frontend | HTML, CSS and JavaScript with Jinja2 templates | Browser-based chat interface |
| Deployment | Docker, Uvicorn and GitHub Actions CI/CD (README) | Containerized application deployment and automation |

The dependency file pins package versions. These are repository declarations, not proof that every dependency installs successfully or that every feature works in the current environment.

### 3.2 High-Level Architecture

The source code indicates the following general workflow:

1. The user submits a text question or uploads an image through the web interface.
2. FastAPI receives the request through the chat or image-upload endpoint.
3. The agent-decision module analyzes the input and uses an LLM to select a specialized agent.
4. The selected agent handles the request:
   - Conversation agent for general conversation.
   - RAG agent for questions intended to use ingested medical documents.
   - Web-search processor for current or time-sensitive information.
   - Computer-vision agents for supported medical-image categories.
5. The response is returned to the browser. For selected image-analysis outputs, a human-validation workflow is also described.

The README presents this as a multi-agent graph workflow. The implementation of the routing and agent functions is visible in `agents/agent_decision.py`.

### 3.3 RAG and Document Processing Workflow

The RAG implementation is one of the most relevant parts of the repository. The source code documents this pipeline:

1. **Document parsing:** Docling converts PDF documents into structured content and extracts page images, figures and tables.
2. **Image summarization:** An LLM is used to describe extracted images so that relevant visual information can be represented in text.
3. **Document formatting:** Extracted image placeholders are replaced with generated image summaries.
4. **Semantic chunking:** The document is initially divided around heading boundaries and then passed through an LLM-based chunking process.
5. **Embedding and storage:** Document chunks are stored in Qdrant with dense embeddings and sparse BM25 representations.
6. **Query expansion:** An LLM can add medical terminology, synonyms and related concepts to the user's query.
7. **Hybrid retrieval:** Qdrant is configured for hybrid retrieval combining dense and sparse representations.
8. **Reranking:** A CrossEncoder reranks retrieved chunks. The configuration sets retrieval top-k to 5 and reranker top-k to 3.
9. **Response generation:** The response-generation prompt instructs the model to answer only from retrieved context, acknowledge insufficient information, and avoid inventing source links.
10. **Source references:** Source document paths and reference-image paths are appended to the response.

The source code establishes that these components are implemented in the repository. It does not establish retrieval accuracy, citation correctness or clinical reliability.

### 3.4 Agent Roles

The agent-decision prompt lists the following agents:

| Agent | Intended role |
|---|---|
| Conversation Agent | General conversation and medical questions handled through a conversational LLM |
| RAG Agent | Answers specific medical knowledge questions using the ingested document collection |
| Web Search Processor Agent | Retrieves and summarizes current web information |
| Brain Tumor Agent | Intended for brain MRI tumor detection and segmentation; implementation is commented out / marked as upcoming in the inspected source |
| Chest X-ray Agent | Classifies chest X-ray images into COVID-19 or normal categories using a DenseNet121-based model |
| Skin Lesion Agent | Segments skin lesions using a U-Net model |

The repository README also describes confidence-based routing and agent-to-agent handoff. The decision module defines a confidence threshold of 0.85 for routing decisions. This is an implementation setting, not a validated measure of medical confidence.

## 4. Features Documented or Observed in Source

| Capability | Repository evidence | Evaluation classification |
|---|---|---|
| Conversational medical assistant | Conversation agent and chat endpoint in source | Source-code-observed; not executed |
| Multi-agent routing | LangGraph state graph and LLM-based agent decision module | Source-code-observed; not executed |
| Medical document ingestion | Command-line ingestion script supports a file or directory | Source-code-observed; not executed |
| PDF parsing | Docling-based parser with OCR, table structure and formula-enrichment options | Source-code-observed; not executed |
| Image and figure extraction from documents | Parser saves page images, tables and picture items | Source-code-observed; not executed |
| Image summarization during ingestion | LLM-based image summarization in content processor | Source-code-observed; not executed |
| Semantic document chunking | Heading-based splitting followed by LLM-based chunking | Source-code-observed; not executed |
| Dense vector retrieval | Azure OpenAI embeddings and Qdrant dense vectors | Source-code-observed; not executed |
| Hybrid retrieval | Qdrant configured with dense and sparse vectors and BM25 sparse embeddings | Source-code-observed; not executed |
| Query expansion | LLM expands a query with medical terms and related concepts | Source-code-observed; not executed |
| Reranking | Sentence Transformers CrossEncoder reranker | Source-code-observed; not executed |
| Grounded RAG response prompt | Prompt instructs the model to use only retrieved context and acknowledge missing information | Source-code-observed; output quality not tested |
| Source document links | Response generator extracts source metadata and adds document paths | Source-code-observed; link accessibility and citation support not tested |
| Web search | Tavily search integration with up to five results configured | Source-code-observed; not executed |
| PubMed search | A PubMed search class exists, but its integration is commented out in the inspected web-search agent | Code present but not active in inspected flow |
| Chest X-ray classification | DenseNet121 implementation with COVID-19 and normal classes | Source-code-observed; not executed |
| Skin lesion segmentation | U-Net implementation and overlay output | Source-code-observed; not executed |
| Brain tumor analysis | Listed as planned/TBD; import and execution are commented out in inspected image-analysis module | Not implemented in the inspected active path |
| Human-in-the-loop validation | Agent documentation describes LangGraph interruption and validation UI; `/validate` endpoint exists | Documented and partially visible in source; full workflow not executed |
| Speech-to-text | ElevenLabs transcription endpoint using the `scribe_v1` model | Source-code-observed; not executed |
| Text-to-speech | ElevenLabs text-to-speech endpoint | Source-code-observed; not executed |
| Image upload | API accepts PNG, JPG and JPEG, with a configured 5 MB maximum | Source-code-observed; not executed |
| Docker deployment | Dockerfile builds the app and defines a health check | Source-code-observed; not built or deployed by the team |
| Public hosted demo | README contains an embedded demo recording | Demo recording documented; live hosted application not established |

## 5. Practical Experiments

### Evaluation Method

The three common feasibility-study prompts are retained below for consistency with the other evaluated systems. They were **not submitted to a running instance**. The repository does not provide a confirmed public hosted instance that the team used for these tests. Running the system would require cloning/installing the project, configuring external API credentials and preparing its local document/model data. As requested for this evaluation, no local download or installation was performed.

Consequently, the experiments are classified as **Not tested – Repository inspection only**. No response quality, retrieval relevance, paper ranking or citation accuracy result is claimed.

### Experiment 1 – Medical Research Question Answering

**Standard query:**

> In adults with type 2 diabetes, what does clinical research say about the effect of regular physical activity on HbA1c levels?

| Criterion | Recorded result |
|---|---|
| Query submitted to a running application | Not tested |
| Actual generated response | Not available |
| Medical answer relevance and clarity | Not tested |
| Research papers retrieved | Not tested |
| Citations or source links returned | Not tested |
| Source publications opened and verified | Not tested |
| Uncertainty and limitations in answer | Not tested |
| Outcome | **Not tested – Repository inspection only** |

**Repository-level observation:** The project contains a RAG response generator whose prompt requires answers to be based only on retrieved context and instructs the model to state when the context is insufficient. This is a design intention visible in code; it is not evidence that the standard query produces a correct or sufficiently supported answer.

### Experiment 2 – Research Paper Retrieval

**Standard query:**

> Randomized controlled trials physical activity HbA1c type 2 diabetes adults

| Criterion | Recorded result |
|---|---|
| Query submitted to a running application | Not tested |
| Actual retrieved results | Not available |
| Research paper titles and metadata | Not tested |
| Search filters and sorting | Not tested |
| Retrieval relevance | Not tested |
| Ranking quality | Not tested |
| Citation and source verification | Not tested |
| Outcome | **Not tested – Repository inspection only** |

**Repository-level observation:** The RAG pipeline retrieves chunks from a locally configured Qdrant collection. The inspected agent-decision prompt describes a limited set of ingested topics, including brain tumors and COVID-19 chest X-ray literature. The repository does not establish that a broad, up-to-date collection of diabetes exercise trials is preloaded. The web-search component uses Tavily; the PubMed search implementation is commented out in the inspected web-search agent.

### Experiment 3 – Evidence Comparison

**Standard query:**

> Compare the findings of clinical studies investigating aerobic exercise versus resistance training for improving HbA1c in adults with type 2 diabetes.

| Criterion | Recorded result |
|---|---|
| Query submitted to a running application | Not tested |
| Actual generated comparison | Not available |
| Multiple research studies retrieved | Not tested |
| Findings from individual studies distinguished | Not tested |
| Differences in study outcomes synthesized | Not tested |
| Claim-level citations checked | Not tested |
| Outcome | **Not tested – Repository inspection only** |

**Repository-level observation:** The response-generation component can assemble multiple retrieved document chunks into a context and instruct the LLM to answer from that context. The code review does not demonstrate a dedicated evidence-comparison feature or establish that the system reliably distinguishes study designs, populations, outcomes or conflicting findings.

### Other Checks

| Check | Status |
|---|---|
| Repository README and documentation | Reviewed |
| Selected source files and configuration | Reviewed |
| Dependency declarations | Reviewed |
| Public demo recording | Linked in README; not treated as a runtime test |
| Application installation | Not performed |
| API credentials configured | Not performed |
| Documents ingested into Qdrant | Not performed |
| Medical image models executed | Not performed |
| Human-validation workflow executed | Not performed |
| Voice interaction executed | Not performed |
| Screenshots of a live application session | Not captured |

## 6. Strengths

1. **Modular multi-agent architecture:** The project separates conversation, RAG, web search and image-analysis responsibilities. This provides a useful architectural example for systems that need different workflows for different request types.
2. **Detailed RAG pipeline:** The repository combines document parsing, image summarization, semantic chunking, query expansion, hybrid retrieval and reranking.
3. **Hybrid retrieval approach:** Dense embeddings and sparse BM25 retrieval are configured together in Qdrant, offering a design that can retrieve semantically related content while also considering keyword matches.
4. **Document-aware processing:** Docling is used to parse PDFs and extract tables, figures and images. The content processor adds image summaries to the text representation before chunking.
5. **Reranking stage:** A CrossEncoder is used after retrieval to reorder candidate chunks, with a configured top-three result set.
6. **Source-path handling:** The RAG response generator extracts source metadata and adds source-document paths and reference-image paths to the generated response.
7. **Insufficient-context instruction:** The response prompt explicitly tells the model not to answer from unsupported prior knowledge and to acknowledge when the retrieved context is insufficient.
8. **Current web search integration:** Tavily is used to retrieve web results for time-sensitive queries.
9. **Medical image workflows:** The active code includes chest X-ray classification and skin lesion segmentation, extending beyond text-only medical assistance.
10. **Human review concept:** The repository documents an interruption and validation workflow for medical computer-vision outputs.
11. **Voice interaction:** Speech-to-text and text-to-speech endpoints are included through ElevenLabs.
12. **Open-source availability:** The source code and setup instructions are publicly available under the Apache 2.0 license, allowing technical inspection and adaptation subject to the license.

## 7. Limitations and Implementation Observations

The following points are based on repository inspection. They are not runtime failures, and they should be rechecked against a running deployment before being treated as confirmed user-facing defects.

### 7.1 Setup and Configuration Requirements

- The application requires external credentials for Azure OpenAI, ElevenLabs, Tavily and Hugging Face reranking, depending on which features are used.
- The README states that alternative LLM or embedding providers may require code changes.
- The RAG workflow requires documents to be ingested into the local Qdrant collection before retrieval can work.
- The repository's usage instructions note that the first run may download models and may encounter errors while downloads and installations complete.
- The dependency list is extensive and includes machine-learning, computer-vision, document-processing and audio packages. This may increase setup time and resource requirements.

### 7.2 Research Coverage and Source Limitations

- The agent-decision prompt describes the currently ingested RAG knowledge as covering selected brain-tumor and COVID-19 chest X-ray topics. The repository does not establish a comprehensive medical research corpus.
- The PubMed search class exists, but its invocation is commented out in the inspected web-search agent. The active web-search implementation shown uses Tavily.
- The RAG source references are generated from stored document paths. This does not by itself establish bibliographic completeness, DOI/PMID metadata, or that each cited source supports the exact generated claim.
- No standardized retrieval benchmark, citation verification results or clinical validation results were identified in the reviewed files.

### 7.3 Implementation Scope

- Brain-tumor analysis is described as an upcoming feature, and the corresponding import and execution path are commented out in the inspected image-analysis module.
- The active chest X-ray model is configured for two classes: COVID-19 and normal. It should not be interpreted as a general chest-radiology diagnostic model.
- The skin-lesion module implements segmentation. Its presence does not establish validated diagnosis of benign or malignant disease.
- The README's broad description of medical diagnosis and assistance should therefore be read alongside the narrower active model implementations.

### 7.4 Code-Level Points Requiring Further Verification

- The agent-decision prompt contains potentially conflicting routing instructions: it says that requests without an uploaded image should always go to the conversation agent, while also listing RAG and web-search routing for specific medical and current-information questions. Actual routing behavior should be tested.
- The FastAPI `/chat` request model includes a `conversation_history` field, but the inspected endpoint calls `process_query(request.query)`; the supplied history is not visibly passed through that endpoint.
- The application creates a session cookie, while the inspected agent-decision module defines a fixed LangGraph thread configuration. The relationship between browser sessions and conversation-state isolation requires verification.
- The agent documentation describes LangGraph interruption, pending-validation retrieval and workflow resumption. The inspected `/validate` endpoint accepts a validation result and calls `process_query` again. The complete persistence-and-resume behavior should be verified before assuming the documented workflow operates as intended.
- The RAG source links are constructed using a localhost base URL in the inspected implementation. Their accessibility in a deployed environment requires configuration or verification.
- The RAG confidence value is calculated from retrieved documents and is used for routing decisions. It should not be interpreted as clinical confidence or a validated probability of answer correctness.

### 7.5 Privacy, Security and Clinical Safety

- The repository includes input and output guardrail prompts, but their effectiveness has not been independently tested.
- The inspected application code exposes upload, chat, validation and voice endpoints. Authentication, authorization, rate-limiting enforcement, production deployment security and data-retention behavior were not established by this review.
- A Docker health endpoint reports application health; it does not establish clinical correctness or operational security.
- No independent clinical validation, regulatory approval, prospective evaluation or medical-device status was established from the reviewed repository.
- No real patient data was used during this evaluation.

These points are evidence limitations or areas requiring verification; they should not automatically be interpreted as proof that the application is insecure or unusable.

## 8. Relevance to Our Project

Our **AI Medical and Research Assistant** focuses on conversational medical question answering, research retrieval, semantic search, RAG-based responses, citations and evidence comparison. The reviewed repository offers several technically relevant design ideas.

| Area | Multi-Agent Medical Assistant | Relevance to Our Project |
|---|---|---|
| Query handling | LLM-based routing among specialized agents | Can inform separation of medical QA, research and other query workflows |
| RAG | Document parsing, query expansion, hybrid retrieval and reranking | Useful reference for improving retrieval quality |
| Vector database | Qdrant with dense and sparse retrieval | Demonstrates hybrid vector and keyword retrieval |
| Document processing | Docling extraction of text, tables and figures | Relevant to future PDF research-paper ingestion |
| Chunking | Heading-aware and LLM-based semantic chunking | Useful for preserving research-document context |
| Response grounding | Prompt instructs the model to use retrieved context only | Supports our emphasis on evidence-grounded answers |
| Source references | Source-document and image paths appended to responses | Highlights the importance of traceability; bibliographic citation verification remains necessary |
| Web search | Tavily-based current web search | Could inform a separate current-information retrieval workflow |
| Medical images | Chest X-ray classification and skin-lesion segmentation | Outside the central scope of our research-focused capstone |
| Human review | Validation workflow for selected image outputs | Demonstrates a human oversight concept for higher-risk outputs |
| Voice | ElevenLabs speech services | Optional accessibility feature, not a core requirement for our current scope |

The project should be treated as a **technical reference implementation**, not as proof that all of its advertised capabilities are clinically reliable or more effective than our proposed system.

## 9. Potential Improvements for Our Project

Based on the repository's architecture and the needs of our capstone, the following ideas may be considered:

1. **Improve retrieval with hybrid search:** Evaluate combining semantic vector similarity with keyword retrieval, rather than relying on dense semantic retrieval alone.
2. **Add a reranking stage:** Rerank candidate chunks before sending them to the language model, then measure whether this improves relevance.
3. **Use structure-aware PDF parsing:** Preserve headings, tables and figures when processing research papers.
4. **Improve query understanding:** Expand or normalize medical queries carefully while preserving the user's original intent.
5. **Strengthen citation traceability:** Store bibliographic metadata such as title, authors, journal, year, DOI and PMID alongside document chunks. Link individual claims to verifiable sources where possible.
6. **Make insufficient evidence explicit:** When retrieved sources do not support an answer, clearly state the limitation rather than generating unsupported details.
7. **Separate workflows by intent:** Keep general medical questions, research retrieval and evidence comparison as distinguishable workflows.
8. **Evaluate retrieval independently:** Use fixed queries and relevance judgments to measure retrieval performance rather than assuming that hybrid search or reranking automatically improves results.
9. **Add privacy and session-isolation checks:** Verify that user conversations and uploaded documents are separated appropriately.
10. **Avoid unnecessary scope expansion:** Medical-image diagnosis and voice processing are technically interesting but should not displace the project's primary research-assistance objectives unless they are explicitly required.

These are recommendations derived from the source-code review, not claims that our project already implements them.

## 10. Overall Assessment

The Multi-Agent Medical Assistant is a technically relevant open-source reference project. Its most notable contribution to this feasibility study is its detailed RAG architecture: Docling-based document parsing, image summarization, semantic chunking, query expansion, Qdrant hybrid retrieval, CrossEncoder reranking and context-constrained response generation. It also demonstrates how a medical assistant can be organized into specialized agents using LangGraph.

The repository additionally contains implementations for web search, selected medical-image workflows, voice services and a human-validation concept. However, some advertised capabilities are incomplete or require careful qualification. Brain-tumor analysis is marked as upcoming and is not active in the inspected image-analysis module; PubMed search code is present but commented out in the inspected web-search flow; and the RAG corpus is described as covering selected topics rather than comprehensive medical literature.

The three common experiments were not executed because this evaluation was limited to GitHub-based repository inspection. Therefore, answer quality, research retrieval performance, evidence comparison, citation correctness, usability and clinical safety remain **Not tested**. The source code provides useful architectural evidence, but it does not establish actual performance or clinical reliability.

**Overall conclusion:** The repository is a strong technical reference for multi-agent orchestration and advanced RAG design. Its architecture offers ideas that may improve our project's retrieval and document-processing pipeline. It should not be treated as a validated clinical system or as a directly comparable hands-on research platform based on this desk review alone.

## 11. Screenshots and Supporting Evidence

No screenshots of a live application session were captured because the application was not installed or executed.

The repository README contains:
- An embedded demonstration recording.
- A technical flow-chart image.
- A project logo.

These are developer-provided repository assets and are not screenshots captured by the project team. They may be consulted for visual understanding, but they are not evidence of independently tested behavior.

## 12. References

All implementation references below point to the public repository reviewed on 24 December 2026.

1. Multi-Agent Medical Assistant – Main README: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant
2. Agent workflow and human-in-the-loop documentation: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/README.md
3. Agent routing and graph orchestration: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/agent_decision.py
4. Application API and endpoints: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/app.py
5. Model and application configuration: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/config.py
6. Dependency versions: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/requirements.txt
7. Docker deployment configuration: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/Dockerfile
8. RAG orchestration and document ingestion: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/rag_agent/__init__.py
9. PDF document parsing: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/rag_agent/doc_parser.py
10. Document content processing and semantic chunking: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/rag_agent/content_processor.py
11. Qdrant hybrid vector store: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/rag_agent/vectorstore_qdrant.py
12. Query expansion: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/rag_agent/query_expander.py
13. CrossEncoder reranking: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/rag_agent/reranker.py
14. RAG response generation and source extraction: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/rag_agent/response_generator.py
15. Web-search processing: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/web_search_processor_agent/web_search_processor.py
16. Tavily search implementation: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/web_search_processor_agent/tavily_search.py
17. PubMed search implementation: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/web_search_processor_agent/pubmed_search.py
18. Image-analysis agent: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/image_analysis_agent/__init__.py
19. Local input/output guardrails: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/agents/guardrails/local_guardrails.py
20. Document ingestion command: https://github.com/souvikmajumder26/Multi-Agent-Medical-Assistant/blob/main/ingest_rag_data.py
21. Project methodology and evidence rules: https://github.com/adhishmodi/ai-medical-and-research-assistant/blob/main/research/feasibility-study/01-study-methodology.md
22. Common evaluation criteria: https://github.com/adhishmodi/ai-medical-and-research-assistant/blob/main/research/feasibility-study/02-evaluation-criteria.md

# CP1 SRS — Engineering Baseline

**Project:** AI Medical and Research Assistant
**Source document:** CP1 SRS PDF supplied for this project (November 2026).
**Purpose of this file:** searchable Markdown baseline of the SRS scope for CP2 traceability. It is not a replacement for the signed/original SRS PDF.

## 1. System purpose

The system is a web-based intelligent assistant for accessing and understanding medical and research information. It combines natural-language interaction with retrieval-based research assistance. Responses are intended to be supported by retrieved information and source references where available.

## 2. Intended users

- Medical students
- Researchers
- Healthcare professionals
- Academicians
- Administrator (for administrative functions described by the SRS)

## 3. Core scope described by the SRS

- Conversational medical and research assistance.
- Retrieval-Augmented Generation (RAG).
- Semantic information retrieval.
- Research evidence discovery.
- Source and citation support.
- Conversational context.
- User interface for questions, answers and evidence.
- Medical safety and limitations.

## 4. Major functional areas to trace in CP2

1. User-facing question and answer workflow.
2. Query processing and retrieval.
3. AI/RAG response generation using retrieved context.
4. Research evidence and source presentation.
5. Conversation/context handling.
6. User/account-related functions where implemented and in approved scope.
7. Document upload/analysis and administrator interfaces only where included in the approved implemented scope.

## 5. Quality and constraint themes

The SRS identifies usability, reliability, security, accuracy/relevance, source transparency, maintainability, extensibility, portability, responsiveness, privacy and medical safety as quality concerns. It also states that sensitive configuration values and API credentials must be protected.

## 6. Architecture themes

The SRS describes a layered architecture comprising presentation, query processing, retrieval, AI/RAG processing, research evidence/source, data/knowledge and external-service layers. Its high-level flow is:

User → Query → Query Processing → Semantic Retrieval → Retrieved Context → RAG/AI

## 7. Data and RAG themes

The SRS describes relational data storage and vector storage for semantic similarity search. It includes database entities for application data and a vector workflow in which query/document embeddings support retrieval of relevant chunks for the RAG process. CP2 must verify the actual repository migrations and implementation rather than assume every designed entity is already implemented.

## 8. Medical safety boundary

The SRS explicitly frames the product as educational/research assistance rather than autonomous clinical decision-making. It is not intended to replace qualified healthcare professionals, independently diagnose diseases, prescribe medication or make definitive clinical decisions. AI-generated information may be inaccurate and should be verified using reliable medical and scientific sources.

## 9. CP2 interpretation

- Treat this baseline as the requirement source for the traceability matrix; inspect the complete original SRS when mapping detailed FR/NFR identifiers.
- Distinguish designed requirements from features actually implemented in the CP1 prototype.
- Do not treat future-work items as mandatory CP2 features without team and faculty approval.
- Every approved requirement should map to implementation evidence and at least one test.

## 10. Related engineering plan

See [CP2 Implementation & Testing Plan](CP2_IMPLEMENTATION_PLAN.md) for phases, ownership, test strategy, acceptance scenarios, edge cases, quality gates and handover checklist.

---

**Original artifact note:** The original CP1 SRS PDF remains the authoritative document. This Markdown file is a concise engineering index derived from it; it intentionally does not reproduce the full report.
# 4. Feasibility Assessment

Assess the proposed AI Medical and Research Assistant using project requirements, implementation evidence, system evaluations and realistic constraints. Update this document as evidence becomes available.

## 4.1 Technical feasibility

Consider:

- Frontend and backend technologies required.
- AI model and inference-provider availability.
- Retrieval-augmented generation (RAG) architecture.
- Medical and academic data-source availability and licensing.
- Embedding generation, vector storage and retrieval quality.
- Citation traceability and source verification.
- Authentication, authorization and data protection.
- Deployment, monitoring, reliability and maintainability.
- Integration complexity and technical risks.

**Assessment:** Pending evidence.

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

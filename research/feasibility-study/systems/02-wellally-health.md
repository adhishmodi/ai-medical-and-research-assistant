# WellAlly Health — Feasibility Study

**Project:** AI Medical and Research Assistant  
**System evaluated:** WellAlly Health  
**Repository:** https://github.com/huifer/WellAlly-health  
**Repository branch inspected:** `main`  
**Evaluation date:** December 24, 2026  
**Evaluation method:** GitHub-only source-code and documentation inspection  
**Execution status:** Not cloned, downloaded, installed, configured, or executed

> **Scope and evidence note:** This report is based on the project's public GitHub repository, including its README, selected Claude Code command definitions, specialist instructions, technical documentation, data-structure documentation, drug-interaction documentation, and package metadata. The repository was inspected remotely through GitHub. No local copy was created and no commands were run. Therefore, this report distinguishes documented features and observed configuration from runtime-verified behavior. The existence of an instruction file does not prove that the described workflow executes correctly.

---

## 1. Executive Summary

**WellAlly Health is a local-first personal health record (PHR) and personal health information management system that uses AI through Claude Code workflows.** It is not simply a static medical-record database: the repository explicitly defines AI-assisted health question answering, analysis, risk-assessment instructions, report generation, image-based medical document extraction, and specialist consultation workflows.

However, it is also **not a conventional standalone web chatbot or a scientific medical research assistant**. Its primary purpose is to organize and interpret an individual's own health records, rather than search academic literature, retrieve clinical trials, or synthesize evidence across research papers.

The most important findings are:

1. **AI integration exists, but it is command- and instruction-driven.** The project is built around Claude Code slash commands, skills, specialist definitions, and subagent-oriented workflows. The `/ai` command explicitly defines a natural-language health chat operation.
2. **Medical document understanding is a central feature.** The `/save-report` command describes image analysis and extraction of structured laboratory and imaging information. It explicitly names an MCP image-analysis tool, `mcp__4_5v_mcp__analyze_image`.
3. **The project is data-centric but does not use a conventional database server in its documented design.** Its records are stored as JSON files and organized through filesystem directories and a global `data/index.json` file.
4. **Specialist and multidisciplinary workflows are specified.** The repository describes 16 clinical specialty domains, specialist instructions, and a coordinator that is instructed to start relevant subagents in parallel and combine their opinions. Runtime execution was not tested.
5. **Its privacy positioning needs qualification.** The README claims that data stays local and is not uploaded. However, the documented use of Claude Code and a named MCP image-analysis integration means that local file storage alone does not prove that every AI operation is processed entirely offline or that no data is transmitted to an external AI service.
6. **It is not a direct replacement for our capstone's research-oriented functions.** The inspected repository does not establish scholarly-paper retrieval, PubMed integration, evidence ranking, or citation-grounded synthesis across academic publications.

**Overall classification:** AI-assisted, Claude Code-based personal health record and health-management workflow system.

---

## 2. System Overview

### 2.1 Purpose

The repository describes WellAlly Health as a personal health record system that organizes medical reports, prescriptions, imaging records, medications, allergies, health measurements, and other personal health information.

The stated goal is to convert information that may be scattered across paper reports, images, and other records into a structured, searchable local knowledge base.

Its intended users are individuals who want to maintain and review their own health information. The project also provides workflows for AI-assisted interpretation and multidisciplinary health analysis.

**Source:** [Project README](https://github.com/huifer/WellAlly-health/blob/main/README.md)

### 2.2 Main Feature Areas

| Feature area | Repository-described capability |
|---|---|
| Personal health records | Store profile information, allergies, medications, medical reports, imaging, surgeries, and other records |
| Medical document understanding | Extract structured information from images of laboratory reports and medical documents |
| AI health interaction | Natural-language question answering through the `/ai chat` command |
| Health analysis | Analyze personal health records, trends, and correlations according to command instructions |
| Risk assessment | Define risk-prediction workflows for selected health risks |
| Specialist analysis | Use specialist-specific instructions for focused analysis |
| Multidisciplinary consultation | Coordinate multiple specialty analyses and combine their findings |
| Drug-interaction management | Maintain and query a structured drug-interaction rules file |
| Radiation tracking | Record imaging-related radiation information and calculate cumulative exposure according to documented formulas |
| Lifestyle and wellness | Provide analysis skills for areas such as sleep, nutrition, fitness, and mental health |

These are capabilities described in the repository. They were not functionally tested in this evaluation.

---

## 3. AI Integration and User Interaction

### 3.1 Claude Code as the AI Interface

The README identifies Claude Code as a prerequisite. Its quick-start instructions ask the user to open Claude Code in the project directory and interact with the system using slash commands.

The repository contains:
- `.claude/commands/` — command definitions.
- `specialists/` and related specialist instruction files — specialty roles and consultation guidance.
- `skills/` — reusable analysis instructions.
- `data-example/` — example health-data structures.

This architecture differs from a conventional chatbot application with a dedicated browser-based chat interface, frontend, backend API, and separately deployed model service.

**Important distinction:** WellAlly does have a documented conversational AI operation, but the inspected repository does not establish a standalone chatbot UI. Its interaction model is primarily Claude Code's command-line interface and instruction files.

### 3.2 The `/ai` Command

**Source:** [`.claude/commands/ai.md`](https://github.com/huifer/WellAlly-health/blob/main/.claude/commands/ai.md)

The `/ai` command definition lists five operations:

| Operation | Intended purpose |
|---|---|
| `/ai analyze` | Analyze personal health data, identify patterns, trends, and anomalies, and generate suggestions |
| `/ai predict` | Estimate selected health risks using named risk-scoring approaches |
| `/ai chat` | Answer natural-language questions about the user's health data |
| `/ai report` | Generate a health report, with an HTML report-generation workflow described |
| `/ai status` | Display AI feature configuration and status information |

The command file describes `/ai chat` as a natural-language health question-answering operation. Its examples include questions about average sleep duration, recent weight, blood-pressure trends, relationships between exercise and sleep, and personal health risks.

The specified chat workflow is:

1. Parse the user's query and identify intent and entities.
2. Retrieve relevant personal health data.
3. Perform the required analysis, such as statistical, trend, or correlation analysis.
4. Generate a natural-language response.
5. Provide relevant suggestions and possible follow-up operations.

This is evidence of an explicitly documented AI chat workflow. It should not be dismissed as a database-only project. At the same time, the command file is a Markdown instruction specification; the evaluation did not execute it or verify the quality of its answers.

### 3.3 Analysis and Risk-Prediction Instructions

The `/ai analyze` definition describes reading user profile and health data, performing correlation analysis, trend analysis, and anomaly detection, and generating a report.

It names methods including:
- Pearson and Spearman correlation.
- Linear regression and moving averages.
- CUSUM and Z-score anomaly detection.

The `/ai predict` definition names Framingham risk scoring and ADA risk scoring for selected risk categories.

These are methods and workflows specified by the command documentation. Their inclusion does **not** prove that every calculation is implemented in executable code, validated against clinical datasets, or clinically accurate. No risk-prediction experiment was performed.

### 3.4 Specialist and Multidisciplinary Consultation

**Sources:**
- [Specialist command](https://github.com/huifer/WellAlly-health/blob/main/.claude/commands/specialist.md)
- [Consultation coordinator](https://github.com/huifer/WellAlly-health/blob/main/specialists/consultation-coordinator.md)

The specialist command describes a workflow that:
1. Validates the requested specialty.
2. Reads the corresponding specialist definition.
3. Retrieves relevant health records and, where applicable, chronic-disease tracking data.
4. Uses the Claude Code Task tool to start a specialist subagent.
5. Displays the resulting analysis.

The consultation coordinator describes a multidisciplinary process:
1. Assess the case and identify relevant specialties.
2. Select specialists based on symptoms and abnormal findings.
3. Start relevant specialist subagents in parallel.
4. Collect and integrate the separate analyses.
5. Prioritize findings and produce an overall report and follow-up suggestions.

The README lists 16 specialty domains, including cardiology, dermatology, endocrinology, gastroenterology, geriatrics, gynecology, hematology, neurology, oncology, orthopedics, pediatrics, psychiatry, respiratory medicine, urology, and nephrology, as well as general practice.

**Evaluation limitation:** Parallel subagent execution is specified in the instructions, but no live consultation was run. Actual task scheduling, successful parallel execution, cross-agent state handling, and the clinical quality of the combined report remain unverified.

### 3.5 Is It a Chatbot?

The answer depends on what is meant by chatbot:

- **AI conversational capability:** Yes. The `/ai chat` command explicitly describes natural-language question answering.
- **Standalone chatbot interface:** Not established by the inspected repository. The documented interface is Claude Code and its slash commands.
- **General medical research chatbot:** Not established. The primary context is the user's personal health record, not a scholarly literature corpus.
- **AI-powered workflow system:** Yes, according to the command, skill, and specialist definitions.

Therefore, the most accurate description is **an AI-assisted personal health management system with command-based conversational interaction**, rather than a conventional standalone medical chatbot.

---

## 4. Technical Architecture

### 4.1 Architecture Components

| Component | Responsibility | Evidence |
|---|---|---|
| Claude Code | Main AI interaction environment | README prerequisite and command workflow |
| Slash commands | Define user-facing operations and instructions | `.claude/commands/` |
| Skills | Reusable domain-specific analysis instructions | `skills/` |
| Specialist definitions | Define specialty-specific analysis roles | `specialists/` and `.claude/specialists/` |
| Consultation coordinator | Describe specialty selection and opinion integration | `specialists/consultation-coordinator.md` |
| JSON files | Store structured personal health information | README and technical documentation |
| Filesystem directories | Organize records by category and date | README and technical documentation |
| Global index | Locate records and support file-oriented queries | `data/index.json` and query command |
| MCP image-analysis tool | Support image-based medical document understanding | `save-report.md` |

### 4.2 Documented Workflow

The following diagram represents the repository's documented design, not a runtime trace.

```mermaid
flowchart TD
    A[User] --> B[Claude Code]
    B --> C[Slash Command]
    C --> D[Command Instructions and Skills]
    D --> E[Read Personal Health Records]
    E --> F[JSON Files and Global Index]
    D --> G[AI Analysis or Image Analysis]
    G --> H[Specialist Instructions]
    H --> I[Specialist Subagents]
    I --> J[Consultation Coordinator]
    J --> K[Combined Health Analysis]
    G --> L[Structured Report or Record]
    L --> F
```

### 4.3 Conventional Backend and Application Stack

The inspected repository is primarily organized around Claude Code configuration, Markdown instructions, local data files, and supporting scripts. The inspected `package.json` declares no npm runtime dependencies and its build, lint, type-check, test, and formatting scripts are placeholder commands that print messages and exit successfully.

This does not prove that no executable Python or shell scripts exist elsewhere in the repository. It does mean that the package metadata does not demonstrate a conventional, fully implemented Node.js backend or a meaningful automated test pipeline.

**Architecture classification:** Claude Code-centered AI workflow with local file-based persistence, rather than a verified deployed web application with a conventional database-backed API.

---

## 5. Database and Data Storage

### 5.1 Storage Model

The README and technical documentation describe JSON files and a filesystem directory structure. The project explicitly states that it does not require a database server.

The data is organized by record type and, for medical reports, by date or month. The system uses a global index file to locate records.

### 5.2 Example Data Structure

The repository describes a data layout similar to:

```text
data/
  profile.json
  allergies.json
  radiation-records.json
  index.json
  interactions/
    interaction-db.json
    interaction-logs/
  medications/
  生化检查/
  影像检查/
  手术记录/
  出院小结/
```

This is the documented structure. It does not mean that populated personal health records are publicly available in the repository.

### 5.3 Global Index and Query Mechanism

**Sources:**
- [Query command](https://github.com/huifer/WellAlly-health/blob/main/.claude/commands/query.md)
- [Save-report command](https://github.com/huifer/WellAlly-health/blob/main/.claude/commands/save-report.md)
- [Data structure documentation](https://github.com/huifer/WellAlly-health/blob/main/docs/data-structures.en.md)

The `/query` command instructs Claude Code to read `data/index.json`, select matching records, open their corresponding JSON files, and format the results.

Documented query types include:
- All records.
- Biochemical records.
- Imaging records.
- Most recent records.
- Records for a specified date.
- Abnormal biochemical results.

This is structured, index-based file retrieval. The inspected files do not establish vector embeddings, semantic retrieval, or a vector database.

### 5.4 Database Classification

| Database concept | Finding |
|---|---|
| Relational database server | Not established |
| NoSQL database server | Not established |
| Vector database | Not established |
| JSON-based structured storage | Documented |
| Filesystem-based record organization | Documented |
| Global file index | Documented |
| Semantic vector search | Not established |

WellAlly is **data-centric**, because its workflows depend on personal health records. However, it is not database-server-centric in the conventional sense. Its documented storage model is JSON and filesystem-based.

---

## 6. Medical Document Understanding

### 6.1 Image-Based Record Ingestion

**Source:** [`.claude/commands/save-report.md`](https://github.com/huifer/WellAlly-health/blob/main/.claude/commands/save-report.md)

The `/save-report` command describes accepting an image path and extracting structured information from a medical report.

The documented workflow includes:
1. Validate an optional examination date.
2. Read the image.
3. Invoke the named image-analysis tool `mcp__4_5v_mcp__analyze_image`.
4. Identify whether the report is biochemical or imaging-related.
5. Extract the relevant fields.
6. Generate a JSON record.
7. Preserve a copy of the original image.
8. Update the global index.
9. Report the saved record and extracted summary to the user.

### 6.2 Types of Information to Extract

For biochemical reports, the command specifies extraction of:
- Examination date and institution.
- Test names and measured values.
- Units and reference ranges.
- Abnormality indicators.

For imaging reports, it specifies extraction of:
- Examination type and body part.
- Findings and descriptions.
- Measurements and lesion dimensions.
- Relevant imaging characteristics.
- Report conclusion or diagnostic impression.

The command contains different prompt templates for modalities such as ultrasound, X-ray, CT, MRI, endoscopy, pathology, ECG, mammography, and PET-CT.

### 6.3 Validation Instructions and Limitations

The command specifies date-priority rules, date-format normalization, missing-value handling, preservation of original numerical values, and asking the user when the report type cannot be identified.

These are useful documented safeguards. However:
- OCR or image-extraction accuracy was not measured.
- No benchmark or test dataset was evaluated.
- No clinician-reviewed extraction results were inspected.
- The reliability of the extracted medical information was not established.

**Classification:** AI image-analysis integration and structured extraction are explicitly specified; runtime accuracy is not verified.

---

## 7. Other Health-Management Features

### 7.1 Drug-Interaction Database

**Source:** [Drug interaction database documentation](https://github.com/huifer/WellAlly-health/blob/main/docs/drug-interaction-database.md)

The repository documents a structured interaction rules file at `data/interactions/interaction-db.json`.

The documentation describes four categories:
- Drug–drug interactions.
- Drug–disease interactions.
- Drug–dose conflicts.
- Drug–food interactions.

It also describes five severity levels: A, B, C, D, and X, with associated management recommendations and monitoring information.

The documentation describes a data format with interaction type, drug or disease information, severity, mechanism, clinical impact, recommendations, management, evidence references, and metadata.

The presence of this documentation and data format does not establish that the database is comprehensive, current, clinically validated, or equivalent to a professional drug-information service. The underlying rule set was not exhaustively audited in this evaluation.

### 7.2 Radiation Tracking

The README and technical documentation describe radiation-record tracking, body-surface-area adjustment, cumulative exposure, and a decay model. The technical documentation names the Mosteller formula for body surface area and describes a 50% per year decay assumption.

These are repository-described calculation methods. Their clinical appropriateness, implementation accuracy, and validation were not tested.

### 7.3 Lifestyle and Wellness Skills

The README lists 20 reusable analysis skills, covering areas such as:
- Sleep.
- Nutrition and diet.
- Fitness.
- Mental health.
- Health trends.
- Infection.
- Rehabilitation.
- Occupational health.
- Traditional Chinese Medicine constitution analysis.

The project also describes workflows for child and family health, women's and men's health, chronic disease management, and lifestyle tracking.

These features broaden WellAlly beyond a simple document archive, but their output quality and runtime behavior remain untested.

---

## 8. Privacy, Security, and Medical Safety

### 8.1 Local Storage Claims

The README describes the system as local-first and states that health records are stored in local files, without cloud uploads or an external database.

The technical documentation also describes local filesystem storage and operating-system file permissions. It identifies file-level encryption as a future possibility rather than an already implemented protection.

### 8.2 Important Qualification About AI Processing

The repository's privacy statements must be interpreted carefully.

- Personal records are documented as being stored locally in JSON files and directories.
- The system relies on Claude Code for its AI interaction model.
- The `/save-report` command explicitly invokes `mcp__4_5v_mcp__analyze_image` for image analysis.
- The README also identifies Claude Code and an AI image-recognition integration as part of the project.

Therefore, **local data storage does not by itself prove that every AI operation is fully offline**. The inspected repository does not establish the exact network behavior, data-transmission configuration, provider retention policy, or whether all AI processing can be performed locally.

The roadmap mentions a local LLM option for fully offline operation, which should be treated as a planned direction rather than an already verified feature.

### 8.3 Security and Medical Safety

The README states that the project is not a medical device and that its analysis must not replace professional medical advice. It also states that the system does not provide specific medication dosages, directly prescribe prescription medicines, or predict life prognosis.

These disclaimers are important, but they do not constitute independent clinical validation or a security audit.

---

## 9. Technical Strengths and Limitations

### 9.1 Strengths

1. **AI-assisted interaction:** The `/ai chat` command defines natural-language questions about personal health information.
2. **Structured personal health records:** JSON and filesystem organization provide a portable and inspectable data format.
3. **Medical document extraction workflow:** The project specifies image-based extraction of laboratory and imaging reports.
4. **Specialist-oriented analysis:** Specialty-specific instructions organize analysis by clinical domain.
5. **Multidisciplinary coordination design:** A coordinator is specified to combine findings from multiple specialist subagents.
6. **Broad health-management scope:** The repository covers medication, allergies, radiation tracking, chronic disease, and lifestyle-related information.
7. **Open-source availability:** The repository is published under the MIT License.
8. **No database-server requirement:** The documented file-based storage model avoids the need to configure a separate database server.

### 9.2 Limitations and Risks

1. **Claude Code dependency:** The documented interaction model requires Claude Code, rather than providing a clearly established independent web chatbot.
2. **Runtime behavior not verified:** Command files and workflow instructions were inspected but not executed.
3. **No established academic research retrieval:** The inspected files do not demonstrate scientific-paper search or citation-grounded evidence synthesis.
4. **File-based storage constraints:** JSON and filesystem storage may require additional engineering for concurrent access, large datasets, advanced querying, and multi-user deployment.
5. **Unverified AI extraction accuracy:** Medical document extraction was not benchmarked.
6. **Unverified specialist execution:** Parallel subagent behavior and the quality of integrated recommendations were not tested.
7. **Clinical database quality not established:** Drug-interaction documentation does not prove completeness or clinical validation of all rules.
8. **Privacy claims require qualification:** Local storage does not establish that external AI inference never receives user data.
9. **No meaningful automated test suite established by package scripts:** The inspected npm test, lint, type-check, and build commands are placeholders that exit successfully after printing messages.
10. **Encryption not established:** The technical documentation lists file-level encryption as a future capability.

### 9.3 Evaluation Limitations

The following were not tested:
- Installation and setup.
- Claude Code authentication or account requirements.
- Actual execution of `/ai chat`, `/ai analyze`, or `/ai predict`.
- Image-analysis integration and extraction accuracy.
- Drug-interaction results.
- Specialist or multidisciplinary consultation.
- Parallel agent execution.
- Data persistence after command execution.
- Network traffic or external AI data handling.
- Security, privacy, and clinical safety in operation.

These are **not tested**, not demonstrated failures.

---

## 10. Comparison with Our AI Medical and Research Assistant

Our capstone focuses on medical information retrieval and research assistance, including research-question answering, academic paper retrieval, evidence comparison, and citation-supported responses.

WellAlly focuses on personal health information management and AI-assisted interpretation of a user's own records.

| Capability | WellAlly Health | Our AI Medical and Research Assistant |
|---|---|---|
| Personal medical record management | Core focus | Not the primary focus |
| Structured JSON health-record storage | Documented | Different project data model |
| AI natural-language interaction | Documented through Claude Code `/ai chat` | Conversational research interface is a core objective |
| Medical report image extraction | Documented | Potential future enhancement |
| Specialist-oriented health analysis | Documented through skills and subagent instructions | Not the same primary workflow |
| Multidisciplinary consultation | Documented workflow | Not the same primary workflow |
| Drug-interaction rule management | Documented | Not the primary focus |
| Academic paper retrieval | Not established | Core objective |
| Research evidence comparison | Not established | Core objective |
| Research-paper citation support | Not established | Core objective |
| Dedicated vector database for scholarly retrieval | Not established | Evaluated as part of our research architecture |

### 10.1 What We Can Learn from WellAlly

- Organize AI functionality into modular task-specific workflows.
- Separate structured data storage from AI reasoning instructions.
- Use specialist roles for domain-specific analysis.
- Preserve original medical documents alongside extracted structured data.
- Use a coordinator to combine separate specialist outputs.
- Make medical safety disclaimers and uncertainty explicit.
- Distinguish local storage from the location where AI inference is performed.

### 10.2 What WellAlly Does Not Demonstrate for Our Core Requirements

The inspected repository does not establish a scientific literature search pipeline, scholarly metadata retrieval, paper ranking, research-paper deduplication, or claim-level citation verification.

A system that analyzes a person's laboratory reports is performing a different task from a system that retrieves randomized controlled trials and compares their findings. Similarly, a local health-record index is not equivalent to a semantic research-paper index.

---

## 11. Evidence Classification

| Evidence category | Meaning in this report |
|---|---|
| Repository documentation | Claims and features described in README or technical documentation |
| Configuration observed | Actual Markdown command definitions, specialist instructions, or package metadata inspected |
| Data structure observed | JSON schemas and file organization described in repository files |
| Inference | Interpretation based on the inspected repository contents |
| Not verified | No adequate evidence to make a reliable conclusion |
| Not tested | No runtime experiment was performed |

Most AI behavior described in this report is defined in Markdown command and specialist instruction files. It is therefore classified as documented or configuration-observed behavior, not as independently runtime-verified functionality.

---

## 12. References

### Primary Repository

1. [WellAlly Health — GitHub repository](https://github.com/huifer/WellAlly-health)
2. [README.md](https://github.com/huifer/WellAlly-health/blob/main/README.md)
3. [package.json](https://github.com/huifer/WellAlly-health/blob/main/package.json)
4. [MIT License](https://github.com/huifer/WellAlly-health/blob/main/LICENSE)

### AI Integration and Specialist Workflows

5. [AI command definition](https://github.com/huifer/WellAlly-health/blob/main/.claude/commands/ai.md)
6. [Query command definition](https://github.com/huifer/WellAlly-health/blob/main/.claude/commands/query.md)
7. [Save-report command definition](https://github.com/huifer/WellAlly-health/blob/main/.claude/commands/save-report.md)
8. [Specialist command definition](https://github.com/huifer/WellAlly-health/blob/main/.claude/commands/specialist.md)
9. [Consultation coordinator](https://github.com/huifer/WellAlly-health/blob/main/specialists/consultation-coordinator.md)
10. [Specialist directory](https://github.com/huifer/WellAlly-health/tree/main/specialists)
11. [Skills directory](https://github.com/huifer/WellAlly-health/tree/main/skills)

### Data, Architecture, and Safety

12. [Technical implementation details](https://github.com/huifer/WellAlly-health/blob/main/docs/technical-details.md)
13. [Data structure documentation](https://github.com/huifer/WellAlly-health/blob/main/docs/data-structures.en.md)
14. [Drug interaction database documentation](https://github.com/huifer/WellAlly-health/blob/main/docs/drug-interaction-database.md)
15. [English user guide](https://github.com/huifer/WellAlly-health/blob/main/docs/user-guide.en.md)
16. [Changelog](https://github.com/huifer/WellAlly-health/blob/main/CHANGELOG.md)

### External Project Information

17. [WellAlly Health official website](https://www.wellally.tech/)
18. [WellAlly Health pricing and project information](https://www.wellally.tech/pricing)

---

## Final Conclusion

WellAlly Health is **not merely a database**. Its GitHub repository documents AI-powered natural-language health interaction, personal health analysis, risk-assessment workflows, image-based medical document extraction, and specialist-oriented consultation using Claude Code commands, skills, and subagent instructions.

At the same time, it is **not a conventional standalone chatbot or a scientific medical research assistant**. Its central purpose is personal health-record management and AI-assisted interpretation of a user's own health data. The documented storage layer is JSON and filesystem-based, not a demonstrated relational or vector database.

For our AI Medical and Research Assistant capstone, WellAlly is a useful reference for modular AI workflows, medical-document understanding, structured health-data management, and specialist coordination. It does not establish the scholarly literature retrieval and evidence-synthesis capabilities that distinguish our project's research-assistant focus.

**Overall classification:** Claude Code-based AI-assisted personal health record and health-management system.

**Evaluation result:** GitHub source and documentation review completed; runtime experiments not performed.

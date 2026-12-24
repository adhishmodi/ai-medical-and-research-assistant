# System Evaluation: Medical Assistants AI

## 1. System Information

| Attribute | Details |
| --- | --- |
| System Name | Medical Assistants AI |
| Official Website | https://www.medicalassistants.ai/ |
| System Category | AI-assisted clinical documentation and healthcare workflow automation platform |
| Operator / Organization | Medical Assistants, Inc. (website footer) |
| Application Portal | https://notes.medicalassistants.ai/ |
| Evaluation Date | December 24, 2026 |
| Evaluation Type | Desk research and public-interface inspection; no authenticated hands-on trial |
| Evaluated By | Project Team |
| Project | AI Medical and Research Assistant |
| Repository | https://github.com/adhishmodi/ai-medical-and-research-assistant |
| Document Location | `research/feasibility-study/systems/08-medical-assistants-ai.md` |

**Evidence standard:** *Publicly documented* means advertised or described by the vendor; *observed* means visible on an inspected public page; *tested* requires an actual executed interaction and recorded output; *could not verify* means insufficient evidence. No product functionality was tested within an authenticated account. The absence of evidence does not establish that a feature is absent.

## 2. Purpose

Medical Assistants AI markets itself as an AI platform for healthcare professionals to reduce clinical documentation and administrative work. Its advertised workflow includes pre-visit review of patient information, listening to clinical encounters, producing structured notes and visit summaries, and automated patient follow-up. These are **vendor claims**, not independently measured outcomes. [1]

The website describes use cases for general practice, therapists, psychiatrists, counselors, and developmental/behavioral pediatricians. Advertised templates include SOAP, DAP, BIRP, MSE, and ADOS-style documentation. [1]

The product's documented emphasis is **clinical workflow automation**, whereas our capstone's stated emphasis is **research retrieval, semantic search, citation-grounded answers, and evidence comparison**. The inspected public pages do not establish that Medical Assistants AI offers a dedicated scientific literature search or research synthesis workflow.

## 3. Access Requirements

### Registration and onboarding

The official site links to `https://notes.medicalassistants.ai/`. The publicly visible portal provides email/password sign-in, a sign-up link, Google sign-in, password recovery, and links to Terms, Privacy, and BAA documents. These controls were **observed**, but registration, identity verification, trial activation, and the authenticated dashboard were **not tested**. [2]

### Advertised trial and commercial plans

| Access option | Publicly advertised terms | Verification |
| --- | --- | --- |
| Free trial | $0 for 14 days; no credit card required | Vendor-documented; not activated |
| Trial entitlements | Full access to all tools and specialty templates, including AI Medical Scribe and AI Phone Calls | Vendor claim; not tested |
| Trial usage | 14 days of unlimited usage | Vendor claim; actual enforcement not tested |
| Pay As You Go | $0.99 for first 15 minutes, $1.00 per additional 15 minutes | Vendor-advertised prices; no purchase |
| Enterprise | Custom pricing; custom EHR/workflow integrations, specialty templates, volume pricing, priority support/SLA, custom BAA/security review | Commercial offering; **Not tested – Paid subscription required** |

Source: official pricing page. [1] The vendor advertises full feature access during the trial; therefore it would be inaccurate to label ordinary advertised features as paid-only *during the trial*. Specific post-trial entitlements, taxes, billing behavior, account eligibility, and registration verification requirements **could not be verified**.

**Restrictions respected:** No payment initiated, no subscription purchased, no account created, and no real patient data entered.

## 4. Features Observed

**Important:** The features below are primarily **publicly documented**, not experimentally demonstrated. Only the public website, its navigation, pricing, and authentication controls were directly observed. [1][2]

| Capability | Evidence / advertised description | Evaluation classification |
| --- | --- | --- |
| AI medical scribe | Produces clinical notes and visit summaries from conversations | Publicly documented; not tested |
| SOAP notes and assessment reports | Structured documentation and treatment-plan outputs advertised | Publicly documented; not tested |
| Visit transcription and speaker diarization | Visit transcript with speaker identification advertised | Publicly documented; not tested |
| Visit preparation | Reviews patient history and highlights relevant concerns | Publicly documented; not tested |
| Patient-file question answering | Users can ask questions about uploaded patient files | Publicly documented; not tested |
| Mental health progress tracking | Visual tracking and trend analysis advertised | Publicly documented; not tested |
| AI patient calls | Follow-up calls about progress and medication adherence advertised | Publicly documented; not tested |
| Documentation style adaptation | Upload a sample report to influence output format/style | Publicly documented; not tested |
| Specialty templates | SOAP, DAP, BIRP, MSE, ADOS-style and specialty workflows | Publicly documented; not tested |
| EHR note transfer | One-click transfer to an existing EHR advertised | Publicly documented; not tested |
| Conversational medical QA | Questions about patient files advertised; general open-ended medical QA not established | Partial documentation; broader capability unverified |
| Scientific paper retrieval | No dedicated research-paper search established on inspected pages | Could not verify |
| Scientific citations and source links | No example of claim-linked PMID/DOI references established | Could not verify |
| Multi-paper evidence comparison | No research synthesis workflow established | Could not verify |
| Document / PDF analysis | Patient-file and sample-report uploads advertised; supported extensions and PDF-specific support not specified | File upload documented; PDF support unverified |
| Multi-turn research chat | No authenticated interaction inspected | Could not verify |
| RAG and semantic search | Internal retrieval architecture not disclosed in inspected pages | Could not verify |
| PubMed / ClinicalTrials.gov integration | No specific scientific database integration established | Could not verify |
| Research export / sharing | No research export formats established | Could not verify |
| Free-trial sign-up entry point | Visible on public website and portal | Observed; activation not tested |

### Interface and usability

The public site exposes Features, How It Works, Pricing, FAQ, Contact, Login, and Start Free Trial navigation. The login portal displays recognizable authentication controls. This supports only a **public-interface usability observation**, not a judgment about the authenticated clinical dashboard, mobile workflow, accessibility, or AI response usability. [1][2]

### Privacy, security, and safety

The company advertises encryption, HIPAA compliance, and BAA availability. The portal links to its Privacy Policy, Provider Terms, and BAA. These are **vendor statements and visible links**, not independent confirmation of regulatory compliance or security implementation. Data retention, deletion, residency, subprocessors, model-training use, audit results, and detailed safeguards were not verified. [1][2][3][4][5]

No clinical output was available to assess disclaimers, hallucination handling, emergency escalation, clinician review requirements, or medical reliability. **Clinical safety is unverified.**

### Export, sharing, and external integrations

The vendor advertises EHR note transfer and custom enterprise integrations. Actual supported EHR systems, interoperability standards, export formats (PDF, DOCX, CSV), research citation export, and integration behavior were not tested. [1]

## 5. Practical Experiments

**Method:** The three exact prompts below were defined in advance. Public product and sign-in pages were inspected, but no authenticated free-trial session was entered. **None of the prompts was submitted.** Accordingly, there are no platform responses, retrieved papers, or citations to report. The correct classification is **Not tested – Authentication required**, not experiment failure. The public pricing page advertises a free trial, so payment was not established as necessary for these experiments. [1][2]

### Experiment 1 – Medical Question Answering

**Exact query:**

> In adults with type 2 diabetes, what does clinical research say about the effect of regular physical activity on HbA1c levels?

| Criterion | Recorded result |
| --- | --- |
| Query submitted / accepted | Not submitted; acceptance not tested |
| Actual response | None obtained |
| Scientific papers identified | Not tested |
| Citations / source links | Not tested |
| Sources opened and verified | No; no sources returned |
| Different studies distinguished | Not tested |
| Limitations / uncertainty in answer | Not tested |
| Errors / usage limits | No runtime errors or limits observed because query was not run |
| Outcome | **Not tested – Authentication required** |

The advertised patient-file QA feature does not independently establish an ability to answer open-ended clinical research questions. [1]

### Experiment 2 – Research Paper Retrieval

**Exact query:**

> Randomized controlled trials physical activity HbA1c type 2 diabetes adults

| Criterion | Recorded result |
| --- | --- |
| Query submitted / accepted | Not submitted; acceptance not tested |
| Actual search results | None obtained |
| Scientific papers identified | Not tested |
| Citation metadata (PMID, DOI, journal) | Not tested |
| Citations / source links | Not tested |
| Sources opened and verified | No; no sources returned |
| Different studies distinguished | Not tested |
| Limitations / uncertainty | Not tested |
| Errors / usage limits | No runtime errors or limits observed because query was not run |
| Outcome | **Not tested – Authentication required** |

No dedicated scientific search capability was established from the inspected public pages; this is **not** proof that the authenticated application lacks one.

### Experiment 3 – Evidence Comparison

**Exact query:**

> Compare the findings of clinical studies investigating aerobic exercise versus resistance training for improving HbA1c in adults with type 2 diabetes.

| Criterion | Recorded result |
| --- | --- |
| Query submitted / accepted | Not submitted; acceptance not tested |
| Actual response | None obtained |
| Scientific papers identified | Not tested |
| Citations / source links | Not tested |
| Sources opened and verified | No; no sources returned |
| Findings from separate studies distinguished | Not tested |
| Comparative synthesis | Not tested |
| Limitations / uncertainty in answer | Not tested |
| Errors / usage limits | No runtime errors or limits observed because query was not run |
| Outcome | **Not tested – Authentication required** |

### Other evaluation checks

| Check | Status |
| --- | --- |
| Public site and product descriptions | Observed |
| Pricing and trial claims | Observed as published claims |
| Public login / sign-up controls | Observed |
| Trial activation and authenticated onboarding | Not tested |
| Medical chat, research retrieval, evidence comparison | Not tested |
| Patient-file or PDF upload | Not tested |
| Citation verification | Not tested |
| EHR transfer, export, patient calls | Not tested |
| Screenshots / saved application outputs | None captured |

**Practical result: Inconclusive.** No performance or clinical accuracy claim can be inferred from these unexecuted experiments.

## 6. Strengths

1. **Broad advertised clinical workflow coverage:** Pre-visit review, transcription, notes, and follow-up are presented within one product. This is a scope observation, not a measured efficiency benefit. [1]
2. **Specialty-oriented documentation:** Templates are advertised for general practice, mental health, and developmental/behavioral care. [1]
3. **Patient-file question answering:** Relevant conceptual overlap with document-grounded medical assistance; answer quality and architecture remain unverified. [1]
4. **Public trial offer:** The website advertises a 14-day, no-credit-card trial with full feature access, potentially allowing evaluation without purchase. Actual entitlements were not tested. [1]
5. **Clear public entry points:** Feature, pricing, and sign-in controls were accessible during public-interface inspection. [1][2]
6. **Integration-oriented claims:** EHR note transfer and enterprise customization are advertised, although interoperability was not tested. [1]

## 7. Limitations

1. **No authenticated testing:** The principal limitation of this study is lack of trial access during evaluation. The three experiments yielded no output.
2. **Research retrieval unverified:** The inspected product descriptions did not establish PubMed, clinical trial database, or scholarly literature retrieval.
3. **Citation grounding unverified:** No generated answer with PMID, DOI, bibliographic reference, or claim-level citation was inspected.
4. **Cross-study synthesis unverified:** No actual evidence comparison was available to evaluate.
5. **PDF-specific analysis unverified:** File upload is advertised, but supported formats, OCR, size limits, and research-paper processing were not established.
6. **Technical architecture undisclosed:** No verified details about models, embeddings, vector databases, RAG, ranking, or indexing were available.
7. **Clinical reliability not independently assessed:** Vendor claims about accurate notes do not establish clinical validity or safety.
8. **Privacy review incomplete:** HIPAA and encryption claims were not independently audited; substantive legal and data-processing provisions were not verified.
9. **Commercial access conditions:** A time-limited trial and usage-based/enterprise offerings are advertised; actual post-trial billing and feature enforcement were not tested. [1]
10. **Product-specific independent evidence limited:** General industry commentary cannot substitute for independent validation of this named platform.

These are **evidence and evaluation limitations**; they should not be presented as demonstrated product failures.

## 8. Relevance to Our Project

Our **AI Medical and Research Assistant** aims to combine conversational medical QA, RAG, semantic search, scientific research retrieval, citation-grounded responses, evidence comparison, and unified research access. These are project objectives, not independently verified completed features.

| Capability | Medical Assistants AI evidence | Our project objective | Interpretation |
| --- | --- | --- | --- |
| Medical question answering | Patient-file QA advertised | Conversational medical QA | Partial conceptual overlap |
| Document understanding | Patient-file and sample-report uploads advertised | Document-grounded medical/research assistance | Potential overlap; PDF specifics unverified |
| Multi-turn conversation | Not established | Conversational interface | Cannot compare performance |
| RAG / semantic search | Not established | Planned retrieval architecture | Cannot compare implementation |
| Scientific paper retrieval | Not established | Core requirement | Potential differentiation, not proven advantage |
| Citation-grounded answers | Not established | Core requirement | Potential differentiation, pending validation |
| Multi-paper evidence comparison | Not established | Core requirement | Potential differentiation, pending validation |
| Clinical note generation | Advertised | Not a primary stated objective | Vendor advertises broader clinical documentation scope |
| AI follow-up calls | Advertised | Not a stated objective | Vendor-specific workflow |
| Specialty templates | Advertised | Not a stated objective | Vendor-specific workflow |
| EHR transfer | Advertised | Not a stated objective | Possible future project consideration |

### Lessons and potential project opportunities

- **Research retrieval:** Integrate reputable biomedical sources and preserve publication identifiers and source URLs.
- **Citation traceability:** Link specific answer claims to verifiable records rather than supplying uncheckable references.
- **Structured evidence comparison:** Extract study population, intervention, comparator, outcomes, effect estimates, and limitations, with appropriate caveats.
- **Semantic relevance:** Evaluate retrieval and re-ranking on representative medical questions rather than assuming improved results.
- **Transparent medical uncertainty:** Distinguish retrieved evidence from generated interpretation; disclose gaps and study limitations.
- **Document-grounded workflows:** Support clearly attributable extraction and question answering from permitted documents.
- **Usability and access:** Make source inspection, research workflows, privacy terms, and feature limits easy to understand.

### Suggested future benchmarks

| Dimension | Proposed metric |
| --- | --- |
| Retrieval relevance | Precision@K, Recall@K |
| Ranking | nDCG, Mean Reciprocal Rank |
| Citation accuracy | Percentage of references resolving to the intended source |
| Answer grounding | Proportion of factual claims supported by cited evidence |
| Comparison quality | Correct extraction of study design, population, intervention, and outcomes |
| Unsupported statements | Unsupported factual claims per answer |
| Performance | End-to-end response latency |
| Usability | Task completion and structured user testing |

**No comparative benchmark was run.** Our project should not be described as superior on the basis of this desk research.

## 9. Overall Assessment

Medical Assistants AI is best characterized, from its inspected public documentation, as a **clinically oriented AI documentation and workflow platform**. It advertises medical scribing, patient-file QA, structured notes, specialty templates, patient follow-up, and EHR-related workflows. Its pricing page advertises a 14-day free trial without a credit card. [1]

For this capstone's research-oriented requirements, the assessment remains limited:

| Evaluation area | Conclusion |
| --- | --- |
| Product scope | Publicly documented (vendor claims) |
| Registration interface | Observed |
| Trial terms | Advertised; not independently activated |
| Medical QA | Patient-file QA advertised; open-ended research QA untested |
| Scientific literature retrieval | Could not verify |
| Citation support | Could not verify |
| Evidence comparison | Could not verify |
| PDF research analysis | Could not verify |
| RAG / semantic search | Could not verify |
| Clinical accuracy and safety | Not independently established |
| Overall hands-on research suitability | **Inconclusive** |

**Final recommendation:** Include Medical Assistants AI in the feasibility study as a clinically focused comparator with potential overlap in document question answering. Its scientific retrieval, citation, and evidence-comparison capabilities must remain **unverified**, not labeled absent or ineffective. No ranking or performance advantage over our project is justified without direct, reproducible comparative tests.

## 10. Evidence and References

**Access date for the following public sources: December 24, 2026.** URLs are recorded for traceability. Vendor claims are distinguished from actual tests throughout the report.

1. **Medical Assistants AI — Official website, features, workflow, pricing, specialties.** https://www.medicalassistants.ai/  
   Also: https://www.medicalassistants.ai/#features and https://www.medicalassistants.ai/#pricing  
   **Evidence type:** Official vendor marketing and commercial claims. **Limitation:** Not independently validated in the application.
2. **Medical Assistants AI — Application login / registration portal.** https://notes.medicalassistants.ai/  
   **Evidence type:** Public interface directly inspected. **Limitation:** Sign-up and authenticated functionality not tested.
3. **Medical Assistants AI — Privacy Policy.** https://www.medicalassistants.ai/privacy  
   **Evidence type:** Legal-document link visible on login page. **Limitation:** Substantive policy terms not verified.
4. **Medical Assistants AI — Provider Terms.** https://www.medicalassistants.ai/provider-terms  
   **Evidence type:** Legal-document link visible on login page. **Limitation:** Detailed terms not verified.
5. **Medical Assistants AI — Business Associate Agreement.** https://www.medicalassistants.ai/baa  
   **Evidence type:** Official BAA link / availability claim. **Limitation:** Agreement terms and implementation not verified.
6. **AI Medical and Research Assistant — Project repository.** https://github.com/adhishmodi/ai-medical-and-research-assistant  
   **Evidence type:** Project context.
7. **AI Medical and Research Assistant — Existing report template.** https://github.com/adhishmodi/ai-medical-and-research-assistant/blob/main/research/feasibility-study/systems/08-medical-assistants-ai.md  
   **Evidence type:** Report structure and section headings.
8. **AI Medical and Research Assistant — Related PubMed evaluation.** https://github.com/adhishmodi/ai-medical-and-research-assistant/blob/main/research/feasibility-study/systems/07-pubmed.md  
   **Evidence type:** Related capstone evaluation context; **not** evidence about Medical Assistants AI functionality.
9. **Momentary — General AI medical assistant industry discussion.** https://momentarylab.com/blog/virtual-care/ai-medical-assistant  
   **Evidence type:** External background only; not product-specific validation.
10. **QuickBlox — General business case and outcomes discussion.** https://quickblox.com/blog/ai-medical-assistants-benefits-challenges-and-opportunities/  
    **Evidence type:** External background only; not product-specific validation.

### Evidence inventory

| Evidence item | Status |
| --- | --- |
| Public marketing and pricing pages | Inspected |
| Public authentication page | Inspected |
| Authenticated trial | Not accessed |
| Actual medical answers | None obtained |
| Scientific retrieval results | None obtained |
| Evidence-comparison output | None obtained |
| Platform-generated citations | None obtained |
| PDF upload or analysis results | None obtained |
| Captured screenshots | None included |
| Payment / subscription | None |
| Real patient information | None entered |

**Evidence integrity statement:** No experiment responses, scientific citations, research results, subscription transactions, clinical accuracy measures, or technical implementation details have been invented. Unverified features remain explicitly labeled as such. This report records the evaluation evidence available on December 24, 2026.

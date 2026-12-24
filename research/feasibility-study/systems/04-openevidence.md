# System Evaluation: OpenEvidence

## 1. System Information

| Attribute | Details |
| --- | --- |
| System Name | OpenEvidence |
| Official Website | https://www.openevidence.com/ |
| Organization | OpenEvidence Inc. |
| Category | AI-powered clinical knowledge search and decision-support platform |
| Intended Users | Verified physicians and other eligible healthcare professionals |
| Evaluation Date | December 24, 2026 |
| Evaluation Type | **Desk research only – authenticated access unavailable due to professional eligibility requirements** |
| Evaluated By | AI Medical and Research Assistant Project Team |
| Repository | https://github.com/adhishmodi/ai-medical-and-research-assistant |
| Document Location | `research/feasibility-study/systems/04-openevidence.md` |

**Methodology:** This evaluation reviews public vendor pages, a publisher announcement, and published independent research. No OpenEvidence account was created, no credentials were submitted, and no authenticated clinical query was executed. *Publicly documented* means described in accessible sources; *independently studied* refers to findings reported by outside investigators, not experiments performed by our team; *not tested* refers to our own access limitation. [1–8]

## 2. Purpose

OpenEvidence describes itself as an AI clinical knowledge and decision-support platform intended to help healthcare professionals answer medical questions using medical literature, guidelines, and other evidence-based sources. Its stated purpose is to make clinical knowledge accessible at the point of care, rather than function as a general-purpose consumer chatbot. The company's privacy policy explicitly says the platform informs, but does not replace, clinicians' independent judgment. [1][3]

### Documented knowledge sources

The official homepage identifies content partnerships or collaborations with **The New England Journal of Medicine (NEJM Group), JAMA Network, Nature Portfolio, Cochrane Systematic Reviews, and National Comprehensive Cancer Network (NCCN)**, including NCCN treatment algorithms. The JAMA Network's own announcement independently confirms its content agreement and describes inclusion of journal full text and multimedia. These partnerships establish content arrangements, **not** that every article or guideline will appear in every answer. [1][5]

### Distinction from general-purpose AI chatbots

OpenEvidence is positioned for verified clinical users, with medical-publisher content arrangements and evidence-oriented responses. An independent 2026 reference-quality study describes it as a retrieval-augmented clinical AI tool and examines citations produced by actual queries. This supports the existence of a retrieval-and-citation workflow in the studied version, but does not disclose every component of its architecture or prove medical accuracy. [1][7]

## 3. Access Requirements

- The public homepage displays **Log In**, **Sign Up**, **New Conversation**, **History**, and a user-guide link. History prompts users to log in. [1]
- The site advertises **free and unlimited access for verified U.S. healthcare professionals**. This is a vendor access claim; no account or billing workflow was tested. [1]
- Professional eligibility and credential verification apply. The evaluation team did not claim professional status, use another person's identification, or attempt to circumvent eligibility checks.
- The exact credentials accepted for each profession, document-upload steps, identity checks, geographic eligibility outside the stated U.S. offer, and any rejection/appeal process were **not independently tested**. The official signup link is https://www.openevidence.com/signup. [1]
- No general public consumer entitlement or university-student access was established from the inspected pages.
- Enterprise access is linked publicly, but enterprise pricing and contractual conditions were **not publicly verified**. [1]

**Access classification: Desk research only – authenticated access unavailable due to professional eligibility requirements.**

## 4. Features Observed

### Public interface inspection

The homepage visibly exposes **New Conversation**, **History**, **User Guide**, **News**, **Download the App**, **About OpenEvidence**, **New Visit**, **Log In**, and **Sign Up**. It also advertises actions such as **Ask for Evidence**, **Ask about Drug Dosing**, and **Write a Prior Auth Letter**, alongside **Visits**, **Doctor Dialer**, and **Enterprise** links. The public user guide exposes Ask, Visits, and Dialer categories. These are *observations of public navigation*, not tests of the authenticated workflows. [1][2]

| Capability | Public evidence | Evaluation status |
| --- | --- | --- |
| Clinical question answering | Official product positioning; independent study submitted clinical prompts and extracted responses | Publicly documented; independently studied; **not tested by team** [1][7] |
| Scientific literature references | Vendor identifies publisher content; independent study extracted 4,979 citations from 150 prompts | Independently studied; **not tested by team** [5][7] |
| Source citations | Independent study checked existence and metadata of returned references | Independently studied; **not tested by team** [7] |
| Links to original sources | Reference workflow supported in external study; exact live link behavior not inspected by team | **Not tested** [7] |
| Multi-source synthesis | Evidence-oriented response workflow and research-depth model options described in public guide | Publicly documented; comparative accuracy **not tested** [2] |
| Guidelines / treatment information | NCCN guideline treatment algorithms advertised; study found guideline and regulatory citations | Publicly documented and independently observed in study [1][7] |
| Conversational interaction | New Conversation and Ask navigation visible | Public interface observed; actual multi-turn behavior **not tested** [1][2] |
| Research-depth modes | User guide describes Osler, Sackett, Snow and variation in research/report comprehensiveness | Publicly documented; **not tested** [2] |
| Clinical visit documentation | Visits and associated documentation/coding functions in public guide | Publicly documented; **not tested** [2] |
| Messaging / fax | Dialer guide describes messages and fax | Publicly documented; **not tested** [2] |
| PDF/document upload and analysis | Fax guide mentions document upload; research-PDF analysis not established by inspected evidence | Research-PDF analysis **not publicly verified** [2] |
| RAG | Independent research describes retrieval-augmented clinical AI | Independently characterized; implementation details not audited [7] |
| Semantic search algorithm | Specific embedding, index, ranking methods not established | **Not publicly documented in reviewed sources** |
| Direct PubMed API/database integration | Study verified references against PubMed; this does **not** establish a product PubMed API integration | **Not publicly verified** [7] |
| Citation/export and sharing | Full export formats and general research sharing workflow not inspected | **Not tested** |
| EHR / enterprise integrations | Enterprise link visible; specific deployment details not evaluated | **Not tested** [1] |

### Privacy, security, and clinical safeguards

OpenEvidence's privacy policy says raw user queries are confidential, states it does not train AI models on protected health information, and describes the platform as support for professional clinical judgment rather than a substitute. The policy also distinguishes professional-user data from PHI handled under healthcare partner agreements. These are official policy statements, not a technical audit by our team. [3]

Its security page claims HIPAA compliance, SOC 2 Type II certification, encryption in transit and at rest, and use of Google Cloud Platform and Vercel infrastructure. The underlying audit report and deployment controls were not independently examined here. [4]

The presence of citations or security claims does not independently validate diagnosis, treatment recommendations, or the factual grounding of every generated sentence.

### Independent evidence about references

A 2026 peer-reviewed study, *Reference quality of OpenEvidence across five medical specialties*, submitted **150 standardized prompts** across oncology, cardiology, rheumatology, psychiatry, and infectious diseases, extracting **4,979 citations**. Researchers reported **no confirmed fabricated references**, but **three abstracts had attribution errors**. The study explicitly did **not** determine whether references supported the clinical claims in the answers. It also reports that a minority of responses had malformed reference lists requiring resubmission. These findings concern the researchers' tested version and sample, not a guarantee for all users or specialties. [7]

## 5. Practical Experiments

**Testing restriction:** The three standardized queries below were **not submitted** to OpenEvidence. No public demonstration containing these *exact* prompts and attributable system outputs was verified in the reviewed sources. Results from independent studies using different prompts are reported separately above and must not be substituted for these experiments.

### Experiment 1 – Medical Question Answering

**Exact query:**

> In adults with type 2 diabetes, what does clinical research say about the effect of regular physical activity on HbA1c levels?

| Criterion | Finding |
| --- | --- |
| Exact public demonstration found | No verified matching example |
| Query submitted / accepted | Not submitted; not tested |
| Actual OpenEvidence answer | None obtained |
| Scientific papers identified | Not tested |
| Citations / source links | Not tested |
| Sources independently opened | Not applicable; no output obtained |
| Study-specific findings distinguished | Not tested |
| Uncertainty / limitations in answer | Not tested |
| Errors / restrictions | Professional eligibility prevents this team's authenticated testing; no runtime error observed |
| Result | **Not tested – Authenticated professional access required** |

### Experiment 2 – Research Paper Retrieval

**Exact query:**

> Randomized controlled trials physical activity HbA1c type 2 diabetes adults

| Criterion | Finding |
| --- | --- |
| Exact public demonstration found | No verified matching example |
| Query submitted / accepted | Not submitted; not tested |
| Actual search results | None obtained |
| Papers, titles, PMID / DOI | Not tested |
| Citations / source links | Not tested |
| Sources independently opened | Not applicable; no output obtained |
| Individual studies distinguished | Not tested |
| Uncertainty / limitations | Not tested |
| Errors / restrictions | Authenticated professional access required; no query executed |
| Result | **Not tested – Authenticated professional access required** |

### Experiment 3 – Evidence Comparison

**Exact query:**

> Compare the findings of clinical studies investigating aerobic exercise versus resistance training for improving HbA1c in adults with type 2 diabetes.

| Criterion | Finding |
| --- | --- |
| Exact public demonstration found | No verified matching example |
| Query submitted / accepted | Not submitted; not tested |
| Actual OpenEvidence answer | None obtained |
| Papers cited and source links | Not tested |
| Sources independently opened | Not applicable; no output obtained |
| Findings of separate studies compared | Not tested |
| Uncertainty / limitations in answer | Not tested |
| Errors / restrictions | Authenticated professional access required; no query executed |
| Result | **Not tested – Authenticated professional access required** |

**Experimental conclusion:** All three standardized experiments are **inconclusive for this evaluation**. No responses, clinical effect estimates, paper lists, or citation results have been fabricated. Independent published evaluations are useful contextual evidence but do not replace the specified tests.

## 6. Strengths

1. **Medical evidence orientation:** Official documentation identifies established journals, systematic reviews, and guideline partners. The JAMA Network independently confirmed its content agreement. [1][5]
2. **Citation traceability demonstrated in published research:** An independent study examined thousands of references and reported no confirmed invented references in its sample, while noting attribution and formatting issues. [7]
3. **Clinical question-answering workflow:** Public Ask/New Conversation interface and peer-reviewed evaluation of submitted clinical prompts support the platform's clinical QA use case. [1][2][7]
4. **Guideline-oriented resources:** NCCN treatment algorithms are advertised; the independent study identified some guideline and regulatory references. [1][7]
5. **Professional-oriented product design:** Credential-gated access and clinician-focused user-guide sections reflect the intended clinical audience. [1][2]
6. **Broader workflow scope:** Public guide covers Visits documentation, coding support, and Dialer functions in addition to evidence search. [2]
7. **Public policy disclosures:** Privacy and security pages describe data handling and claimed safeguards, although this evaluation did not audit compliance. [3][4]

## 7. Limitations

### Product limitations or risks supported by evidence

- **Professional eligibility barrier:** The service is marketed to verified healthcare professionals, limiting access for an unverified student evaluator. [1]
- **Citation correctness is not clinical correctness:** The independent reference-quality study assessed whether references existed, **not** whether cited studies supported answer claims. [7]
- **Reference presentation errors:** The same study reported three attribution errors and occasional malformed reference lists. [7]
- **Dependence on clinical judgment:** The vendor's privacy policy states that clinicians should review answers and make independent diagnosis and treatment decisions. [3]
- **Security claims need contextual verification:** HIPAA and SOC 2 statements are published by the vendor; this team did not inspect audit evidence or test controls. [4]

### Limitations of this evaluation, not demonstrated product failures

- No eligible authenticated account or hands-on access.
- No executed standardized queries, output captures, or original-source link clicks.
- No firsthand assessment of answer speed, medical accuracy, study comparison, or usability after login.
- No validated inventory of every content source, search index, or database integration.
- No verification of PDF research-paper processing, citation export, or detailed enterprise integration.
- No direct pricing transaction or registration completion.

**Interpretation rule:** *Not tested* and *not publicly documented* must not be equated with *feature unavailable*.

## 8. Relevance to Our Project

The AI Medical and Research Assistant capstone **aims** to combine conversational medical QA, RAG, semantic search, scientific literature retrieval, citation-grounded answers, research evidence comparison, and a unified interface. These are objectives, not independently verified implementation outcomes.

| Dimension | OpenEvidence evidence | Our project objective | Comparison |
| --- | --- | --- | --- |
| Clinical question answering | Publicly documented and independently studied | Conversational medical QA | Strong conceptual overlap |
| Scientific literature access | Publisher partnerships and study citations documented | Scientific paper retrieval | Overlap; source coverage not directly compared |
| Citations | Independently studied reference lists | Claim-linked citations | Overlap; support quality requires separate validation |
| RAG | Described as retrieval-augmented in independent study | RAG architecture | Conceptual overlap; internal details unknown |
| Semantic search | Specific method not established | Semantic search | Cannot compare |
| Multi-study synthesis | Research-depth modes described; exact comparison task untested | Evidence comparison | Potential overlap; performance unknown |
| Clinical guidelines | NCCN content and other guidelines documented | Evidence-based medical answers | OpenEvidence has documented clinical-content arrangements |
| Professional access | Verified clinician eligibility | Intended research interface for project users | Potential design distinction, subject to data licensing and safety |
| Clinical documentation / coding | Visits features described | Not among stated core objectives | OpenEvidence advertises broader clinical workflow tools |
| Messaging / fax | Dialer guide describes these | Not a stated objective | Beyond current project scope |
| PDF research analysis | Not verified here | Potential research document workflow | No valid comparison yet |

### Potential lessons for the capstone

1. **Source provenance:** Display source titles, publication metadata, links, and the specific claims each source supports.
2. **Evidence synthesis:** Compare population, intervention, comparator, outcomes, study design, and uncertainty rather than merging conflicting findings.
3. **Verification beyond citation existence:** Test both whether references are real and whether they support the generated claims.
4. **Guideline currency and licensing:** Make dates and permissions visible; do not assume access to licensed full text from publisher partnerships.
5. **Clinical safeguards:** Clearly distinguish research assistance from professional diagnosis or treatment advice.
6. **Access and privacy:** Define intended user groups, permissible uploads, retention, and consent obligations before clinical deployment.
7. **Evaluation rigor:** Use reproducible prompts, manually verified references, error logs, and expert review where appropriate.

**Potential differentiation, not a demonstrated advantage:** Our project could emphasize transparent academic literature workflows and accessible research exploration, provided that licensing, privacy, and clinical safety constraints are respected. There is no basis here to claim superior accuracy or coverage.

## 9. Overall Assessment

OpenEvidence is a **highly relevant comparator** for the capstone's evidence-grounded clinical QA and research-retrieval objectives. Its official pages describe medical publisher and guideline content partnerships, while independent published research establishes that tested versions returned substantial reference lists to clinical prompts. [1][5][7]

| Area | Assessment |
| --- | --- |
| Clinical QA | Publicly documented; independently studied; not tested by team |
| Scientific references | Independently observed in published study |
| Citation existence | Favorable findings in one 150-prompt study, with noted errors |
| Citation support for claims | Not established by the reference-existence study |
| Evidence comparison for standardized prompt | **Not tested** |
| Medical guideline content | Publicly documented; some guideline references independently observed |
| Professional registration | Access restriction documented; signup not completed |
| Privacy / security | Vendor policies and claims available; not audited by team |
| Authenticated usability | **Not tested** |
| Overall hands-on evaluation | **Inconclusive due to professional access restrictions** |

**Recommendation:** Include OpenEvidence as a key clinical evidence-assistant comparator. Its documented content relationships and externally studied citation workflow make it relevant to our design. Maintain a strict distinction between vendor claims, peer-reviewed findings from other investigators, and the team's own unexecuted experiments. No competitive superiority conclusion is warranted.

## 10. Evidence and References

**Access date: December 24, 2026.** The following links are source URLs, not fabricated application outputs.

1. **OpenEvidence official homepage:** https://www.openevidence.com/ — Public navigation, product positioning, partner claims, clinician eligibility, free-access claim, signup and enterprise links. **Vendor source.**
2. **OpenEvidence user guide:** https://www.openevidence.com/user-guide — Public Ask, Visits, Dialer, models, documentation, coding, messaging, and fax descriptions. **Vendor documentation.**
3. **OpenEvidence privacy policy:** https://www.openevidence.com/policies/privacy — Professional-use scope, confidential queries, PHI training statement, clinical judgment disclaimer. **Vendor policy; not independently audited.**
4. **OpenEvidence security and compliance:** https://www.openevidence.com/security — HIPAA, SOC 2 Type II, encryption, and hosting claims. **Vendor security statements; underlying audit not reviewed.**
5. **JAMA Network media center (June 5, 2025), content agreement:** https://media.jamanetwork.com/post/openevidence-and-the-jama-network-sign-strategic-content-agreement — **Publisher-side confirmation** of JAMA content arrangement.
6. **NEJM Group content agreement announcement (February 19, 2025):** https://patients.openevidence.com/announcements/openevidence-and-nejm — **Company announcement** describing NEJM content agreement.
7. **Lotan T, et al. (2026), *Reference quality of OpenEvidence across five medical specialties*, npj Health Systems.** DOI: https://doi.org/10.1038/s44401-026-00142-8 ; full text: https://pmc.ncbi.nlm.nih.gov/articles/PMC13538487/ — **Independent peer-reviewed study** of 150 prompts and 4,979 references. Explicitly did not assess whether sources supported clinical claims.
8. **Artsi Y, et al. (2026), *OpenEvidence clinical question-answering platform: systematic review of early evaluations*, npj Digital Medicine.** https://www.nature.com/articles/s41746-026-03077-4 — **Peer-reviewed systematic review**, included as external context; its individual findings were not quantified in this report.
9. **Project repository:** https://github.com/adhishmodi/ai-medical-and-research-assistant — Project context.
10. **Target report template:** https://github.com/adhishmodi/ai-medical-and-research-assistant/blob/main/research/feasibility-study/systems/04-openevidence.md — Intended repository location.

### Evidence and access record

| Evidence item | Status |
| --- | --- |
| Public homepage and navigation | Inspected via public web retrieval |
| Public user guide | Inspected via public web retrieval |
| Vendor privacy and security statements | Reviewed from public sources |
| Publisher confirmation of content agreement | Located |
| Independent reference-quality study | Reviewed |
| Professional verification | Not attempted |
| Authenticated application | Not accessed |
| Standardized experiments | None executed |
| Actual output for exact three prompts | None obtained |
| Screenshots from authenticated product | None |
| Patient information | None entered |
| Repository changes | None |

**Evidence integrity statement:** No restricted access was attempted, no professional credentials were misrepresented, and no OpenEvidence responses or test outcomes were invented. This is **desk research only**, not a direct functional benchmark. Product limitations and evaluation limitations are distinguished throughout.

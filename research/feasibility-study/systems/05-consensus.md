# System Evaluation: Consensus

## 1. System Information

| Attribute | Details |
|---|---|
| System Name | Consensus |
| Official Website | https://consensus.app/ |
| System Category | AI-powered academic research platform |
| Evaluation Date | 22 December 2026 (date of report) |
| Evaluation Type | Hands-on practical evaluation |
| Evaluated By | Project Team |
| Access Method | Google / Claude sign-in (as observed) |

## 2. Purpose of the System

Consensus is an academic research platform evaluated for its ability to answer research questions, retrieve relevant scholarly papers, compare findings across studies and provide citations that allow users to inspect original publications.

## 3. Features Observed

- AI-generated responses to medical research questions.
- Retrieval and display of related research papers.
- Publication years visible in search results.
- Evidence comparison based on findings from multiple papers.
- Citations associated with individual findings.
- Ability to open original publications where access is available.
- Export options observed: text, citation and PDF.
- Official documentation explaining AI limitations.
- Privacy policy information describing data collection, protection, use and user controls.
- A Consensus Snapshot feature with a separate monthly usage allowance.

## 4. Practical Experiments

### Experiment 1: Medical Research Question Answering

**Query:**

> In adults with type 2 diabetes, what does clinical research say about the effect of regular physical activity on HbA1c levels?

**Observations:**

The evaluator marked all the checks in this experiment as successful ("all yes"). The tested answer was considered to provide a direct response, research references and supporting information in the areas checked during the experiment.

**Result:**

Consensus successfully completed the evaluator's medical research question-answering test. The individual checks and source-level verification details should be retained with the screenshots and publication links.

### Experiment 2: Research Paper Retrieval

**Query:**

> Randomized controlled trials physical activity HbA1c type 2 diabetes adults

**Observations:**

- Most of the displayed papers were considered relevant, particularly near the top of the result list.
- Relevance appeared to decrease farther down the list.
- No search filters were observed during this test.
- Publication year was visible.
- Full-text publication access was available for the papers the evaluator inspected.

**Ranking interpretation (unverified):**

The evaluator suspected that ranking may be influenced by the number of words shared between the original query and a paper's title. This is only an interpretation of the visible result ordering. The internal ranking algorithm was not verified and must not be described as a confirmed feature.

**Result:**

Consensus provided useful research-paper retrieval in this test, with the strongest perceived relevance near the top. The lack of observed filters may limit the user's ability to refine results. The reason for ranking order remains unknown.

### Experiment 3: Evidence Comparison

**Query:**

> Compare the findings of clinical studies investigating aerobic exercise versus resistance training for improving HbA1c in adults with type 2 diabetes.

**Observations:**

- The platform presented findings from multiple papers.
- It explained differences between study outcomes.
- It provided citations for individual findings.

**Result:**

Consensus demonstrated a useful evidence-comparison workflow in the tested scenario by bringing together findings from multiple studies and associating citations with individual points.

### Experiment 4: Limitations and Usability

**Account and registration:**

- Registration was required.
- Sign-in was completed using Google / Claude, as observed by the evaluator.

**Usage and subscription observations:**

- The evaluator reported that almost all features discussed and tested in Experiments 1–4 were available without payment.
- Consensus Snapshot was the notable restriction: the evaluator's observed allowance was 10 uses per month.
- The Snapshot feature was described in the interface as allowing users to explore the nuance of positions in the Consensus Meter by comparing recency, study design and influence of supporting papers, and generating summaries of key research differences.
- After asking four questions, the evaluator's account showed approximately 50% of the monthly usage allowance consumed.

These limits are observations from the evaluator's account and access period. They should not be assumed to apply identically to every account or future plan.

**Export and publication access:**

- Export formats observed: text, citation and PDF.
- The evaluator could open original publications where access was available.

**AI limitations and privacy:**
https://docs.consensus.app/api-comparison/pricing-and-privacy#data-privacy-what-happens-to-your-queries
- The evaluator found that Consensus explicitly explains AI limitations in its official documentation.
- The evaluator reviewed the privacy policy and recorded that it describes collection of account details, search queries and usage data; encryption for data protection; no use of user data to train AI models; sharing with third-party service providers; and user controls to delete search history and accounts.
- These privacy statements are recorded as the evaluator's summary of the policy. The exact policy URL and relevant passages should be added to the references before final submission.

**Result:**

The platform was usable for the tested workflows, with export options and access to original publications. The main practical concern observed was the monthly usage allowance, particularly the amount consumed by a small number of questions and the separate Snapshot cap.

## 5. Citation and Evidence Quality

The evaluator observed citations associated with individual findings and the ability to open original publications. This supports citation traceability as a feature.

However, the report should not claim that every generated claim was independently validated unless each cited publication and the relevant passage were checked. Add specific paper titles, publication links and verification notes here:

| Claim or finding | Cited publication | Original paper opened? | Supports the claim? | Notes |
|---|---|---|---|---|
| To be completed | To be completed | To be completed | To be completed | To be completed |

## 6. Strengths

- Generated answers to the tested medical research question.
- Retrieved a useful set of research papers, with stronger perceived relevance near the top.
- Presented findings from multiple studies and explained differences between outcomes.
- Provided citations for individual findings.
- Allowed users to open original publications where available.
- Offered text, citation and PDF export options.
- Provided official information about AI limitations and privacy practices.

## 7. Limitations

- No search filters were observed in the research retrieval experiment.
- Perceived relevance decreased farther down the result list.
- The internal ranking algorithm was not established by this evaluation.
- Monthly usage allowance was a practical restriction: the evaluator observed approximately 50% consumption after four questions.
- Consensus Snapshot was limited to 10 uses per month on the evaluator's observed access tier.
- Registration was required.
- Full-text access depends on publication availability; access to a paper from the platform should not be assumed for every result.

## 8. Relevance to Our Project

The evaluation identifies several capabilities relevant to the AI Medical and Research Assistant:

- Answer research questions using multiple scholarly sources.
- Retrieve and present relevant research papers.
- Compare findings across studies.
- Associate citations with individual findings.
- Provide access to original publications.
- Offer exportable research results.

These observations can inform feature prioritization. They do not establish that Consensus and our project use the same architecture or retrieval method.

## 9. Potential Improvements for Our Project

Based on the observed strengths and limitations:

1. Provide useful search filters, such as publication year, study type and source, where the underlying data supports them.
2. Make retrieval ordering explainable where possible and evaluate relevance at multiple result positions.
3. Attach citations to the specific claims or findings they support.
4. Provide a clear route from a generated answer to the original publication.
5. Offer practical export formats for research outputs.
6. Make usage limits and any feature restrictions transparent to users.

These are proposed improvements inferred from the evaluation, not claims that Consensus lacks every listed capability.

## 10. Overall Assessment

In the tested scenarios, Consensus performed well as an academic research assistant: it generated a response to the medical research question, retrieved relevant papers, compared findings across studies and supplied citations for individual findings. Export options and access to original publications were also observed.

The main limitations identified by the evaluator were the absence of search filters in the tested retrieval workflow and restrictive monthly usage consumption. The ranking explanation remains unverified. The evaluation was limited to a small number of tests and does not establish clinical accuracy or safety.

## 11. Screenshots and Supporting Evidence

See the [Consensus screenshot index](../screenshots/consensus/screenshots.md), which contains the following evidence:

| Screenshot | Description |
|---|---|
| Initial search | Search query entered |
| Generated answer | Response to the medical research question |
| Research paper result | Retrieved paper list |
| Evidence comparison | Comparison of study findings |
| Citation verification | Citation and publication inspection |

## 12. References

1. Consensus official website: https://consensus.app/
2. Consensus official documentation: add the exact documentation page used to review AI limitations.
3. Consensus privacy policy: add the exact policy URL consulted by the evaluator.
4. Original research papers: add the titles and publication URLs inspected during the experiments.
5. Hands-on evidence: [Consensus screenshots](../screenshots/consensus/screenshots.md).

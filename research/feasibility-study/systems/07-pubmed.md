# PubMed Evaluation

## 1. System Information

| Attribute | Details |
| :--- | :--- |
| **System Name** | PubMed |
| **Operator / Organization** | National Center for Biotechnology Information (NCBI), National Library of Medicine (NLM), National Institutes of Health (NIH), U.S. Department of Health and Human Services (HHS) |
| **Platform Type** | Biomedical and life sciences literature search engine and bibliographic database |
| **Base URL** | https://pubmed.ncbi.nlm.nih.gov/ |
| **Evaluation Date** | December 24, 2026 |
| **Project Context** | AI Medical and Research Assistant (Capstone Feasibility Study) |
| **Repository** | https://github.com/adhishmodi/ai-medical-and-research-assistant |
| **Document Location** | `research/feasibility-study/systems/07-pubmed.md` |

---

## 2. Purpose of the System

PubMed is an official U.S. government literature search engine maintained by the National Library of Medicine (NLM) at the National Institutes of Health (NIH). Its primary purpose is to provide free, searchable access to citations, bibliographic metadata, and abstracts of biomedical and life sciences literature.

PubMed is designed as an **information retrieval and bibliographic indexing system**, not an AI-powered research synthesis engine. It indexes publications and enables researchers, clinicians, and students to locate primary studies, clinical trials, systematic reviews, and meta-analyses. PubMed does not independently validate the medical correctness of indexed publications.

---

## 3. Features Observed

The table below categorizes capabilities based strictly on what was visible across the three open PubMed search-result pages:

| Feature | Status | Notes |
| :--- | :--- | :--- |
| **Keyword-based search** | Observed | Returned 1,237 results for the keyword query in Experiment 2. |
| **Full-sentence query attempts** | Observed (0 results in both tests) | The two tested full-sentence prompts (Experiments 1 and 3) returned 0 results and displayed a notice that automatic term mapping was not applied because the searches retrieved zero results. This does not establish how PubMed handles every natural-language query. |
| **Publication date filtering** | Observed | Filters visible for `1 year`, `5 years`, `10 years`, and `Custom Range`. |
| **Text availability filtering** | Observed | Checkboxes visible for `Abstract`, `Free full text`, and `Full text`. |
| **Article attribute filtering** | Observed | Checkbox visible for `Associated data`. |
| **Article type filtering** | Observed | Checkboxes visible for `Books and Documents`, `Clinical Trial`, `Meta-Analysis`, `Randomized Controlled Trial`, `Review`, and `Systematic Review`, plus a `See all article type filters` option. |
| **Additional filters (e.g., species, language)** | Could not verify | An `Additional filters` button is displayed, but its expanded options were not opened or visible on the captured pages. |
| **Sorting options** | Observed | Dropdown visible with `Best match` (default), `Most recent`, `Publication date`, `First author`, and `Journal`. |
| **Results-by-year timeline** | Observed (when results > 0) | Visible on Experiment 2 page (1986–2027), showing publication counts per year. |
| **Pagination & display options** | Observed | `Display options` button, `Save`, `Email`, `Send to`, and pagination (`Page 1 of 124`) visible on Experiment 2. |
| **Advanced search, alerts & RSS** | Observed | Links for `Advanced`, `Create alert`, `Create RSS`, and `User Guide` are displayed below the search bar on all three pages. |
| **Custom filters** | Observed | `my custom filters` section with an `Edit custom filters` link is visible. |
| **Automatic term mapping / search details** | Observed (Partial) | Mentioned in the zero-result warning banner; however, expanded search details or query translation strings were not displayed on the results pages. |
| **Citation export (`Cite` button)** | Observed | A `[Cite]` action appears next to each individual search result in Experiment 2. |
| **Free full-text indicators** | Observed | Specific results in Experiment 2 explicitly display `*Free PMC article.*`. |
| **Full abstracts in default results view** | Not displayed | The default summary view showed truncated snippets. The Display options control was visible, but switching to the Abstract format was not tested in this evaluation. PubMed help documentation states that Abstract format can display the full abstract. |
| **Direct AI-generated answer** | Not displayed | No direct answer or summary box is generated for any query. |
| **Multi-paper synthesis / comparison** | Not displayed | No cross-study synthesis or contradiction comparison is provided. |
| **Claim-level citations** | Not displayed | No synthesized claims or claim-linked citations appear on the search-result pages. |

---

## 4. Practical Experiments

### Experiment 1: Medical Research Question Answering

- **Exact Query:** `In adults with type 2 diabetes, what does clinical research say about the effect of regular physical activity on HbA1c levels?`
- **Search URL:** `https://pubmed.ncbi.nlm.nih.gov/?term=In+adults+with+type+2+diabetes%2C+what+does+clinical+research+say+about+the+effect+of+regular+physical+activity+on+HbA1c+levels%3F`
- **Search-Result Count:** **0 results**
- **Sort / Filter State:** Default sort set to `Best match`. No filters applied.

#### Retrieved Paper Examples

| Paper Title | Authors | Year | Journal | PMID/DOI | Full-text Availability | Relevance/Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| *No results returned* | — | — | — | — | — | Zero publications retrieved for this natural-language query. |

#### Observations
- The page displayed: *"No results were found."*
- A warning banner stated: *"Your search was processed without automatic term mapping because it retrieved zero results."*
- No abstracts, PMIDs, DOIs, or publication links were returned.
- Filters (`publication date`, `text availability`, `article attribute`, `article type`), `Advanced` search, `Create alert`, `Create RSS`, and `User Guide` remained visible.

#### Citation Availability
- Not applicable (0 results returned).

#### Result and Interpretation
- This exact conversational query returned no records. The page displayed a notice that automatic term mapping was not applied because the search retrieved zero results. This is evidence about the tested query, not proof that all natural-language queries fail. A revised search using key concepts, synonyms, MeSH terms, or Boolean operators would be a separate test.

---

### Experiment 2: Research Paper Retrieval

- **Exact Query:** `Randomized controlled trials physical activity HbA1c type 2 diabetes adults`
- **Search URL:** `https://pubmed.ncbi.nlm.nih.gov/?term=Randomized+controlled+trials+physical+activity+HbA1c+type+2+diabetes+adults`
- **Search-Result Count:** **1,237 results** (124 pages total; Page 1 displayed 10 results). Note: This count represents total matching database records, not the number of independently verified or clinically relevant papers.
- **Sort / Filter State:** Sorted by `Best match`. No filters applied.
- **Results-by-Year Timeline (Observed):** Spans **1986 to 2027**, showing notable recent volume (e.g., 71 in 2024, 114 in 2025, 116 in 2026, and 3 ahead-of-print/indexed for 2027).

#### Retrieved Paper Examples (Page 1 of 124 — All 10 Visible Results)

| Paper Title | Authors | Year | Journal | PMID/DOI | Full-text Availability | Relevance/Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Effectiveness of structured exercise program on insulin resistance and quality of life in type 2 diabetes mellitus -A randomized controlled trial. | Amaravadi SK, Maiya GA, K V, Shastry BA. | 2024 | *PLoS One* (May 21;19(5):e0302831) | PMID: 38771888 / DOI: 10.1371/journal.pone.0302831 | Free PMC article | Clinical Trial. 160 participants aged 30–65 with T2DM; structured aerobic, resistance, and combined exercise. Highly relevant. |
| Strength training is more effective than aerobic exercise for improving glycaemic control and body composition in people with normal-weight type 2 diabetes: a randomised controlled trial. | Kobayashi Y, Long J, Dan S, Johannsen NM, Talamoa R, Raghuram S, Chung S, Kent K, Basina M, Lamendola C, Haddad F, Leonard MB, Church TS, Palaniappan L. | 2023 | *Diabetologia* (Oct;66(10):1897-1907) | PMID: 37493759 / DOI: 10.1007/s00125-023-05958-9 | Free PMC article | Clinical Trial. Directly compares strength training vs. aerobic exercise in normal-weight T2DM (BMI < 25 kg/m²). Highly relevant. |
| Effect of resistance training on HbA1c in adults with type 2 diabetes mellitus and the moderating effect of changes in muscular strength: a systematic review and meta-analysis. | Jansson AK, Chan LX, Lubans DR, Duncan MJ, Plotnikoff RC. | 2022 | *BMJ Open Diabetes Res Care* (Mar;10(2):e002595) | PMID: 35273011 / DOI: 10.1136/bmjdrc-2021-002595 | Free PMC article | Systematic review & meta-analysis of RCTs examining resistance training on HbA1c. Highly relevant. |
| Effect of 5:2 Regimens: Energy-Restricted Diet or Low-Volume High-Intensity Interval Training Combined With Resistance Exercise on Glycemic Control and Cardiometabolic Health in Adults With Overweight/Obesity and Type 2 Diabetes: A Three-Arm Randomized Controlled Trial. | Li M, Li J, Xu Y, Gao J, Cao Q, Ding Y, Xin Z, Lu M, Li X, Song H, Shen J, Hou T, He R, Li L, Zhao Z, Xu M, Lu J, Wang T, Wang S, Lin H, Zheng R, Zheng J, Baker CJ, Lai S, Johnson NA, Ning G, Twigg SM, Wang W, Liu Y, Bi Y. | 2024 | *Diabetes Care* (Jun 1;47(6):1074-1083) | PMID: 38638032 / DOI: 10.2337/dc24-0241 | Free PMC article | Three-arm RCT comparing 5:2 diet or HIIT + resistance training vs. routine lifestyle education. Relevant. |
| Physical activity advice only or structured exercise training and association with HbA1c levels in type 2 diabetes: a systematic review and meta-analysis. | Umpierre D, Ribeiro PA, Kramer CK, Leitão CB, Zucatti AT, Azevedo MJ, Gross JL, Ribeiro JP, Schaan BD. | 2011 | *JAMA* (May 4;305(17):1790-9) | PMID: 21540423 / DOI: 10.1001/jama.2011.576 | Not labeled as Free PMC on search page (Could not verify external access) | Landmark systematic review/meta-analysis of RCTs (≥12 weeks) on structured exercise vs. advice on HbA1c. Highly relevant. |
| Efficacy and safety of retatrutide, a GIP, GLP-1, and glucagon receptor agonist, in people with type 2 diabetes and inadequate glycaemic control with diet and exercise (TRANSCEND-T2D-1): a double-blind, randomised, phase 3 trial. | Bajaj HS, Welch M, Shah P, Luna E, Jaouimaa FZ, Liu B, Liu R, Chen Y, Patel H, Bartee A. | 2026 | *Lancet* (Jun 13;407(10546):2402-2413) | PMID: 42250575 / DOI: 10.1016/S0140-6736(26)00967-0 | Not labeled as Free PMC on search page (Could not verify external access) | Phase 3 drug trial (retatrutide monotherapy) where diet/exercise was only baseline context. Lower direct relevance to exercise effect. |
| Effectiveness of Combined Aerobic and Resistance Exercise on Cognition, Metabolic Health, Physical Function, and Health-related Quality of Life in Middle-aged and Older Adults With Type 2 Diabetes Mellitus: A Systematic Review and Meta-analysis. | Zhang J, Tam WWS, Hounsri K, Kusuyama J, Wu VX. | 2024 | *Arch Phys Med Rehabil* (Aug;105(8):1585-1599) | PMID: 37875170 / DOI: 10.1016/j.apmr.2023.10.005 | Not labeled as Free PMC on search page (Could not verify external access) | Systematic review & meta-analysis on combined aerobic and resistance exercise in middle-aged/older T2DM adults. Relevant. |
| Effects of aerobic and resistance training on hemoglobin A1c levels in patients with type 2 diabetes: a randomized controlled trial. | Church TS, Blair SN, Cocreham S, Johannsen N, Johnson W, Kramer K, Mikus CR, Myers V, Nauta M, Rodarte RQ, Sparks L, Thompson A, Earnest CP. | 2010 | *JAMA* (Nov 24;304(20):2253-62) | PMID: 21098771 / DOI: 10.1001/jama.2010.1710 | Free PMC article | Classic RCT comparing aerobic, resistance, and combined training on HbA1c. Directly relevant. |
| An AI-Powered Lifestyle Intervention vs Human Coaching in the Diabetes Prevention Program: A Randomized Clinical Trial. | Mathioudakis N, Lalani B, Abusamaan MS, Alderfer M, Alver D, Dobs A, Kane B, McGready J, Riekert K, Ringham B, Shehadeh A, Vandi F, Wanigatunga AA, Zade D, Maruthur NM; AI-DPP Study Group. | 2025 | *JAMA* (Dec 16;334(23):2079-2089) | PMID: 41144242 / DOI: 10.1001/jama.2025.19563 | Free PMC article | RCT of AI-powered vs. human-led lifestyle intervention (Diabetes Prevention Program). Tangentially relevant (prevention/lifestyle). |
| A whole-food, plant-based intensive lifestyle intervention improves glycaemic control and reduces medications in individuals with type 2 diabetes: a randomised controlled trial. | Hanick CJ, Peterson CM, Davis BC, Sabaté J, Kelly JH Jr. | 2025 | *Diabetologia* (Feb;68(2):308-319) | PMID: 39305340 / DOI: 10.1007/s00125-024-06272-8 | Free PMC article | RCT focused primarily on a whole-food, plant-based diet/lifestyle intervention rather than isolated physical activity. Moderately/tangentially relevant. |

#### Observations
- **Metadata richness:** Every result displays the title (linked to the article page), full author list, journal name, publication date, volume/issue/page or e-location, DOI, PMID, and truncated snippet excerpt.
- **Study design labeling:** Several entries explicitly display `Clinical Trial.` or study types in their title/snippet (e.g., systematic review and meta-analysis, three-arm RCT).
- **Relevance ranking:** While top results (e.g., Results 1, 2, 3, 5, 8) are highly relevant to exercise and HbA1c in T2DM, keyword matching also introduced adjacent studies (e.g., Result 6 on retatrutide drug therapy and Result 10 on a plant-based diet).
- **Abstracts:** Full abstracts are **not displayed** on the search results page; only short highlighted snippets appear. Opening individual links was not tested.
- **Free full-text distinction:** 7 of the 10 visible results are explicitly marked `*Free PMC article.*`. The remaining 3 do not show this label on the search page, meaning external publisher access or paywall status could not be verified from the results page alone.

#### Citation Availability
- Complete bibliographic identifiers (PMID and DOI) are displayed for all 10 results.
- Each entry includes a `[Cite]` button (popup format not tested).
- Bulk export controls (`Save`, `Email`, `Send to`) are visible above the results list.

#### Result and Interpretation
- PubMed performs strongly for structured, keyword-based literature retrieval, returning 1,237 indexed records including landmark RCTs and meta-analyses. However, users must manually screen snippets and open individual records to separate directly relevant exercise trials from tangentially related drug or diet trials, and to extract findings.

---

### Experiment 3: Evidence Comparison

- **Exact Query:** `Compare the findings of clinical studies investigating aerobic exercise versus resistance training for improving HbA1c in adults with type 2 diabetes.`
- **Search URL:** `https://pubmed.ncbi.nlm.nih.gov/?term=Compare+the+findings+of+clinical+studies+investigating+aerobic+exercise+versus+resistance+training+for+improving+HbA1c+in+adults+with+type+2+diabetes.`
- **Search-Result Count:** **0 results**
- **Sort / Filter State:** Default sort set to `Best match`. No filters applied.

#### Retrieved Paper Examples

| Paper Title | Authors | Year | Journal | PMID/DOI | Full-text Availability | Relevance/Notes |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| *No results returned* | — | — | — | — | — | Zero publications retrieved for this natural-language comparison prompt. |

#### Observations
- Displayed: *"No results were found."*
- Warning banner: *"Your search was processed without automatic term mapping because it retrieved zero results."*
- No comparative table, synthesis, or study links were generated.

#### Citation Availability
- Not applicable (0 results returned).

#### Result and Interpretation
- This exact comparative instruction prompt returned no records. The result demonstrates that PubMed did not produce a literature set for this wording; it does not establish that every natural-language formulation will fail. PubMed is a literature retrieval system, so a comparison task would normally require searching for the relevant concepts and then comparing the retrieved studies separately.

---

## 5. Citation and Evidence Quality

- **Traceability:** Observed as strong for the 10 visible records in Experiment 2. The displayed records included PMIDs, DOIs, journal details, and author information, allowing the records to be located and checked. This observation applies to the inspected results, not necessarily every PubMed record.
- **Study Design Transparency:** The inspected results included records identified as clinical trials, systematic reviews, and meta-analyses. Article-type filters were visible, although filters were not applied during the experiment. PubMed indexing or an article-type label should not be treated as an independent quality assessment.
- **No Independent Medical Validation:** PubMed indexes literature from participating journals; it does **not** independently verify the clinical accuracy, statistical validity, or medical correctness of individual papers.
- **Free vs. Restricted Access:** The `*Free PMC article.*` label clearly identifies open-access articles hosted in PubMed Central. For articles without this label, whether free full text exists on the publisher's site could not be verified from the search-result page.

---

## 6. Search and Filtering Capabilities

- **Keyword vs. Natural Language:** The concise keyword query in Experiment 2 returned 1,237 results, while the two exact full-sentence prompts in Experiments 1 and 3 returned 0. These outcomes are specific to the tested query wording. PubMed also uses Automatic Term Mapping (ATM), including mapping untagged terms to subject headings such as MeSH; search details can be inspected through the Advanced Search interface.
- **Observed Sidebar Filters:**
  - `publication date`: `1 year`, `5 years`, `10 years`, `Custom Range`
  - `text availability`: `Abstract`, `Free full text`, `Full text`
  - `article attribute`: `Associated data`
  - `article type`: `Books and Documents`, `Clinical Trial`, `Meta-Analysis`, `Randomized Controlled Trial`, `Review`, `Systematic Review`, plus `See all article type filters`
  - `my custom filters` and `Additional filters` button (expanded list could not be verified)
- **Sorting Options:** `Best match`, `Most recent`, `Publication date`, `First author`, and `Journal`.
- **Advanced Search Tools:** `Advanced` search builder, `Create alert`, `Create RSS`, and `User Guide` links are visibly integrated.

---

## 7. User Interface and Usability

- **Strengths:** Clean, uncluttered layout with high information density; persistent left-sidebar filters; visual `results by year` timeline (1986–2027) on Experiment 2; clearly highlighted search terms inside snippets; straightforward `Save`, `Email`, `Send to`, and `[Cite]` actions.
- **Friction Points:** For the two zero-result queries, the displayed notice referred to automatic term mapping but did not provide a rewritten query on the inspected result pages. The default summary view showed snippets rather than full abstracts. PubMed's Display options includes an Abstract format, but this was not tested during the evaluation.

---

## 8. Strengths

1. **Authoritative, free biomedical index** operated by NLM/NIH.
2. **Rich metadata in the inspected results:** The 10 visible records in Experiment 2 displayed author information, journal details, PMID, and DOI.
3. **Strong filtering and sorting controls** tailored to evidence-based medicine (e.g., filtering by RCT, Systematic Review, Meta-Analysis, and publication date).
4. **Clear PMC open-access labeling** (`*Free PMC article.*`) directly on the search results page.
5. **High retrieval coverage** for well-formed keyword queries (1,237 records in Experiment 2, including landmark *JAMA*, *Diabetologia*, *Lancet*, and *Diabetes Care* publications).
6. **Workflow utilities:** Built-in citation button, bulk export (`Save`, `Email`, `Send to`), RSS, and search alerts.

---

## 9. Limitations

1. **The two tested full-sentence prompts returned zero results:** The evaluation did not test alternative natural-language wording, MeSH-based reformulation, or Boolean query construction, so it cannot establish a general inability to process natural-language input.
2. **No AI synthesis or direct answers:** Does not summarize findings across papers or answer research questions directly.
3. **No automated evidence comparison:** Cannot compare aerobic vs. resistance training outcomes across retrieved studies.
4. **Default summary view emphasizes snippets:** The inspected results page showed truncated snippets. PubMed also provides an Abstract display format, but switching to it was not tested in this evaluation.
5. **Keyword noise in broad searches:** Experiment 2 included tangentially related drug (retatrutide) and diet (plant-based) trials alongside core exercise RCTs.
6. **No independent medical verification:** Indexing does not equate to clinical validation or guideline endorsement.

---

## 10. Relevance to Our Project

For our **AI Medical and Research Assistant**, PubMed serves as a **foundational retrieval backbone**, not a competing end-user synthesis product:

| Capability Area | PubMed (Observed) | Role / Opportunity in Our Project |
| :--- | :--- | :--- |
| **Scholarly medical literature retrieval** | Strong with keyword queries (1,237 hits). | Use PubMed (e.g., E-utilities API) as a primary, authoritative grounding source. |
| **Search precision & filtering** | Rich filters (RCT, Meta-Analysis, Date, Free full text). | Automatically apply structured PubMed filters based on user intent. |
| **Publication metadata & citation traceability** | Complete (PMID, DOI, journal, authors, year). | Preserve exact PMID/DOI links in every AI response to guarantee traceability. |
| **Abstract availability** | Truncated snippets on search page. | Fetch full abstracts programmatically to ground LLM synthesis. |
| **Access to original publications** | Direct PubMed links; `*Free PMC article.*` flags. | Surface open-access badges and direct DOI/PMID links to original papers. |
| **Multi-paper synthesis & evidence comparison** | Not available. | Core differentiator of our project: synthesize findings and compare aerobic vs. resistance training across retrieved abstracts/papers. |
| **Conversational medical research assistance** | The two tested full-sentence prompts returned 0 results. | Translate natural-language user questions into optimized PubMed keyword/MeSH queries behind the scenes. |

---

## 11. Potential Improvements for Our Project

1. **Automated Query Translation Layer:** Convert conversational user questions (like Experiments 1 and 3) into structured Boolean/MeSH keyword queries before querying PubMed, eliminating zero-result failures.
2. **Semantic Re-ranking:** Apply embedding-based or LLM-based relevance re-ranking over retrieved PubMed records to filter out tangentially related trials (e.g., removing drug monotherapy trials when the user asks about exercise).
3. **Structured Evidence Synthesis & Comparison Tables:** Extract population, intervention, comparator, outcome (PICO), and HbA1c effect sizes from retrieved abstracts to build side-by-side comparisons (e.g., aerobic vs. resistance vs. combined training).
4. **Claim-Level Citations:** Link every synthesized statement directly to its supporting PMID/DOI and source sentence.
5. **Inline Abstract & Open-Access Previews:** Display full abstracts and highlight `Free PMC article` availability directly within the assistant UI.
6. **Evidence Quality & Limitation Disclaimers:** Clearly display study design, sample size, publication year, and a reminder that retrieved studies require clinical context and are not independently validated by PubMed.

---

## 12. Overall Assessment

PubMed is a free and highly traceable biomedical literature index with filtering and sorting tools that support structured literature retrieval. In this evaluation, the concise keyword query returned 1,237 records, while the two tested full-sentence prompts returned 0 results. These outcomes highlight the importance of query formulation; they do not prove that all natural-language searches fail. PubMed is best understood as a literature retrieval resource rather than an AI research-synthesis assistant. For our **AI Medical and Research Assistant**, it can serve as a retrieval layer paired with query translation, relevance re-ranking, and citation-grounded synthesis.

---

## 13. Screenshots and Supporting Evidence

- **Experiment 1 Viewport Screenshot:** Inspected via Chrome active tab. Confirmed the query text in the search bar, `No results were found.`, the warning banner *"Your search was processed without automatic term mapping because it retrieved zero results."*, and left-sidebar filter layout.
- **Experiment 2 Page Text:** Inspected via Chrome background tab text content. Confirmed `1,237 results`, `Page 1 of 124`, the results-by-year timeline (1986–2027), and full metadata for all 10 results on Page 1.
- **Experiment 3 Page Text:** Inspected via Chrome background tab text content. Confirmed the query text, `No results were found.`, and the automatic term mapping warning banner.
- **Visual Assets:** No standalone screenshot image files are attached in this Markdown output.

---

## 14. References

1. **PubMed Search – Experiment 1:** https://pubmed.ncbi.nlm.nih.gov/?term=In+adults+with+type+2+diabetes%2C+what+does+clinical+research+say+about+the+effect+of+regular+physical+activity+on+HbA1c+levels%3F
2. **PubMed Search – Experiment 2:** https://pubmed.ncbi.nlm.nih.gov/?term=Randomized+controlled+trials+physical+activity+HbA1c+type+2+diabetes+adults
3. **PubMed Search – Experiment 3:** https://pubmed.ncbi.nlm.nih.gov/?term=Compare+the+findings+of+clinical+studies+investigating+aerobic+exercise+versus+resistance+training+for+improving+HbA1c+in+adults+with+type+2+diabetes.
4. **Amaravadi SK, et al. (2024).** *PLoS One*, 19(5):e0302831. PMID: 38771888 | DOI: 10.1371/journal.pone.0302831
5. **Kobayashi Y, et al. (2023).** *Diabetologia*, 66(10):1897-1907. PMID: 37493759 | DOI: 10.1007/s00125-023-05958-9
6. **Jansson AK, et al. (2022).** *BMJ Open Diabetes Res Care*, 10(2):e002595. PMID: 35273011 | DOI: 10.1136/bmjdrc-2021-002595
7. **Li M, et al. (2024).** *Diabetes Care*, 47(6):1074-1083. PMID: 38638032 | DOI: 10.2337/dc24-0241
8. **Umpierre D, et al. (2011).** *JAMA*, 305(17):1790-9. PMID: 21540423 | DOI: 10.1001/jama.2011.576
9. **Bajaj HS, et al. (2026).** *Lancet*, 407(10546):2402-2413. PMID: 42250575 | DOI: 10.1016/S0140-6736(26)00967-0
10. **Zhang J, et al. (2024).** *Arch Phys Med Rehabil*, 105(8):1585-1599. PMID: 37875170 | DOI: 10.1016/j.apmr.2023.10.005
11. **Church TS, et al. (2010).** *JAMA*, 304(20):2253-62. PMID: 21098771 | DOI: 10.1001/jama.2010.1710
12. **Mathioudakis N, et al. (2025).** *JAMA*, 334(23):2079-2089. PMID: 41144242 | DOI: 10.1001/jama.2025.19563
13. **Hanick CJ, et al. (2025).** *Diabetologia*, 68(2):308-319. PMID: 39305340 | DOI: 10.1007/s00125-024-06272-8
14. **PubMed Help – Search results, display formats, and full-text availability:** https://pubmed.ncbi.nlm.nih.gov/help/
15. **National Library of Medicine – PubMed Automatic Term Mapping (ATM):** https://www.nlm.nih.gov/databases/download/pubmed_medline.html

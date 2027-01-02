# Phase 7 — Independent AI Review

## A. Query Understanding & Scope

- **Evaluation target:** Audit the website’s generated answer, its 8 retrieved sources, and its claim-level evidence check against the exact user query: *"Find research about myocardial infarction and include relevant records that use the synonym 'heart attack'. Identify duplicate records rather than counting them twice."*
- **Population / Intervention / Comparator / Outcome:** Broad scientific literature search; no specific patient population, intervention, or comparator is specified. **Condition/target:** myocardial infarction (MI) and synonymous terminology (“heart attack”). **Meta-task:** explicit **synonym inclusion** and **duplicate-record identification/deduplication** without double-counting.
- **Setting / Geography / Date window:** Unspecified (global literature, no publication-date floor or ceiling stated).
- **Query ambiguity:** The prompt asks to *find* research and *identify duplicate records*, leaving open whether the user expects a structured list of primary MI studies, a count of deduplicated vs. raw records, or both. It does not ask for dietary/obesity/diabetes risk-factor overviews, nor for individualized clinical advice.

---

## 1. Review Metadata

| Field | Value |
|---|---|
| Reviewer provider / model | Google / Gemini (exact internal version string not exposed) |
| Review date / time / timezone | January 2, 2027, 10:11 PM IST (`+05:30`) |
| Web / source access available? | **Partial.** Independent web search succeeded for all 8 cited records and authoritative guidelines. Direct webpage fetching of `pubmed.ncbi.nlm.nih.gov` was blocked by tool policy; full text of closed-access journals and the website’s internal `rag:*` chunk texts were inaccessible. |
| Capture completeness | **PARTIAL.** Website capture report lacks DOI/PMID/URLs, canonical links, passage texts, ranked candidate pool beyond the 8 shown, duplicate pair IDs, and capture timestamp. |

---

## 2. Overall Finding

The assistant’s answer is **medically benign in tone and appropriately bounded** regarding emergency care and educational disclaimers, and **all 8 retrieved paper titles exist** in PubMed with accurate publication years and broad publication types. However, the response **fails the core task requirements** of the prompt:

1. **Severe retrieval drift / task mismatch:** The query specifically asked for research on **myocardial infarction / “heart attack”**, yet none of the 8 retrieved papers is a primary MI/acute coronary syndrome (ACS) study, universal definition, or clinical guideline. They are broad cardiovascular prevention, obesity, diabetes, exercise, and statin reviews/consensus papers (plus an unrelated 2019 echocardiographic editorial).
2. **Unverifiable deduplication claim (`C08`):** The answer explicitly claims *"Duplicate records from retrieved databases have been consolidated,"* while providing **zero** duplicate pairs, duplicate counts, identifiers, or deduplication criteria—and the website’s own lexical checker labels `C08` **`limitation unsupported`**. Notably, independent verification revealed that Rank 2 (the 2024 ESC obesity consensus statement) **does have a real co-published duplicate in PubMed** (`PMID: 39210706` and `PMID: 39210708`), illustrating the exact type of duplicate record the system should have explicitly surfaced if both were indexed.
3. **Opaque, fragile citation traceability:** Zero inline citation markers appear in the answer text; DOI/PMID/URLs and cited `rag:*` passage texts are all `NOT EXPOSED`; `Direct PubMed results: 0` and `Direct guidance results: 0` indicate the live search adapters returned nothing and only an 8-item indexed RAG store was used.
4. **Outdated pharmacologic evidence:** Rank 7 (a **2013** Cochrane statin review) is 14 years old (search ended January 2012) and predates major updates such as the 2022 USPSTF statin evidence report and modern ACS/MI lipid guidelines.

---

## 3. Source Verification Table (Website’s 8 Retrieved Sources)

*(All identifiers, journals, and snippets below were verified independently via search; none were present in the capture report.)*

| Rank & Website ID | Verified Stable ID & Metadata Match | Source Type & Appropriateness | Text Access | Passage Support for Linked Claims | Evidence Location & Short Quote (≤25 words) | Limitations / Visible COIs |
|---|---|---|---|---|---|---|
| **1** (`rag:192:*`) | *Dietary Approaches to Stop Hypertension (DASH) for the primary and secondary prevention of cardiovascular diseases.* Bensaaud et al., *Cochrane Database Syst Rev.* **2025 May 6**;5(5):CD013729. **PMID:** `40326569`, **PMCID:** `PMC12053460`, **DOI:** `10.1002/14651858.CD013729.pub2`. **Matches** title, year (2025), and Systematic Review type. | **Cochrane Systematic Review.** High methodological quality, but **tangential** to an MI-focused search (dietary primary/secondary CVD prevention). | Abstract & PMC/Cochrane plain-language summary accessible. Website chunk `rag:192:passage:3` not exposed. | **Supports C02 & C06** (even though the website failed to link C02). | Abstract/Methods: *"Primary outcomes were myocardial infarction, heart failure, and stroke."* Plain-language/Summary: *"gaps remain in understanding its long-term impact on preventing cardiovascular disease (CVD), particularly in terms of hard clinical outcomes"*. | Evidence for MI is **low certainty** (1–2 small trials, 0–few events over ≤1 yr; high risk of performance bias & imprecision). Full COI table not accessible in snippet. |
| **2** (`rag:58:*`) | *Obesity and cardiovascular disease: an ESC clinical consensus statement.* Koskinas et al., *Eur Heart J.* **2024 Oct 7**;45(38):4063–4098. **PMID:** `39210706`, **DOI:** `10.1093/eurheartj/ehae508`. **Matches** title, year (2024), and Consensus Statement type (note raw XML `<PublicationType UI="D016428">` leak in UI). | **ESC Clinical Consensus Statement.** Authoritative society document, but **misclassified** by the website UI as *"limited / early evidence"* (likely due to missing "RCT" tag). **Co-published duplicate** exists in *Eur J Prev Cardiol.* (`PMID: 39210708`, DOI `10.1093/eurjpc/zwae279`). | Abstract & PDF excerpts accessible. Website chunks `rag:58:passage:3,5` not exposed. | **Supports C03 & C05** (though C05 over-generalizes *"obesity"* to *"risk factors"*). | Abstract: *"two-thirds of obesity-related excess mortality is attributable to cardiovascular disease."* Intro: *"67.5% of deaths related to high BMI are attributable to cardiovascular disease (CVD)."* Abstract: *"obesity has been under-recognised and sub-optimally addressed compared with other modifiable cardiovascular"*. | Consensus statement, not a primary causal RCT; ESC task-force authors routinely hold varied disclosures (full COI list not inspected). Duplicate PubMed entry (`39210708`) notes identical text. |
| **3** (uncited) | *New Method Improves the Evaluation of Subclinical Left Ventricular Dysfunction in Type 2 Diabetes Mellitus.* Askin et al., *Arq Bras Cardiol.* **2019 Sep 2**. **PMID:** `31483017`, **PMCID:** `PMC6777895`. **Matches** title, journal, year (2019), Editorial/Comment type. | **Short Editorial / Comment** on a Doppler echocardiography study in T2DM. **Inappropriate/irrelevant** for an MI/"heart attack" research query. | PMC text accessible via search snippet. Abstract genuinely unavailable on PubMed as UI noted. | Not cited by the answer. | Body (PMC): *"PSW is an easily measurable echocardiographic parameter obtained in late diastole and can predict subclinical left ventricular dysfunction"*. | Very low hierarchy of evidence (short editorial/commentary); mentions *"myocardial infarction"* only in passing for the Tei index. |
| **4** (`rag:50:*`) | *Cardiovascular disease in type 2 diabetes mellitus: progress toward personalized management.* Ma et al., *Cardiovasc Diabetol.* **2022 May 14**;21(1):74. **PMID:** `35568946`, **PMCID:** `PMC9107726`, **DOI:** `10.1186/s12933-022-01516-6`. **Matches** title, year (2022), Review type (raw XML tag leaked). | **Narrative Review** (open access, 15 pp). Reasonable background source for T2DM/CVD, **indirect** for MI. Does use the phrase `"heart attack"` in body/Table 1. | Abstract & PMC table/body snippets accessible. Website chunk `rag:50:passage:2` not exposed. | **Supports C04** (with minor nuance lost: paper notes paucity of data at younger ages and geographic variation). | Abstract: *"Cardiovascular diseases (CVDs) are the main cause of death among patients with type 2 diabetes mellitus (T2DM)"*. | Narrative review (no systematic search strategy reported); authors note regional/age data gaps. Funded by Gansu Provincial grants. |
| **5** (uncited) | *Exercise and cardiovascular health: A state-of-the-art review.* Isath et al., *Prog Cardiovasc Dis.* **2023 Jul-Aug**;79:44–52. **PMID:** `37120119`, **DOI:** `10.1016/j.pcad.2023.04.008`. **Matches** title, year (2023), Review type. | **Narrative / State-of-the-art Review.** General CVD prevention via exercise; **indirect** for MI. | PubMed metadata/MeSH accessible; full text behind Elsevier paywall. | Not cited by the answer. | Metadata/Keywords: *"Aerobic exercise; Cardiorespiratory fitness; Cardiovascular diseases; Exercise; Physical activity; Resistance exercise."*. | Paywalled full text; COI/abstract text not verifiable from returned snippets. |
| **6** (uncited) | *Macrovascular Complications of Type 2 Diabetes Mellitus.* Viigimaa et al., *Curr Vasc Pharmacol.* **2020**;18(2):110–116. **PMID:** `30961498`, **DOI:** `10.2174/1570161117666190405165151`. **Matches** title, year (2020), Review type (raw XML tag leaked). | **Narrative Review.** T2DM complications; **indirect** for MI. | PubMed abstract accessible. | Not cited by the answer (also independently supports C04). | Abstract Results: *"Cardiovascular disease is the primary cause of death in diabetic patients."*. | Authors note confounding by hypertension, obesity, dyslipidemia and need more clinical studies to isolate T2DM's pure effect. |
| **7** (uncited) | *Statins for the primary prevention of cardiovascular disease.* Taylor et al., *Cochrane Database Syst Rev.* **2013 Jan 31**;2013(1):CD004816. **PMID:** `23440795`, **PMCID:** `PMC6481400`, **DOI:** `10.1002/14651858.CD004816.pub5`. **Matches** title, year (2013), Meta-Analysis/Systematic Review type (raw XML tag leaked). | **Cochrane Systematic Review & Meta-Analysis.** High quality for its era, but **outdated** (searches ended Jan 2012; 14 years old) and focuses on **primary prevention**, not MI treatment/acute research. | PubMed abstract accessible. | Not cited by the answer. | Abstract Conclusions: *"Reductions in all-cause mortality, major vascular events and revascularisations were found with no excess of adverse events"*. | **Outdated** search window (up to 2011–2012); superseded by newer primary-prevention reviews such as USPSTF 2022. |
| **8** (uncited) | *Obesity and cardiovascular health.* Welsh et al., *Eur J Prev Cardiol.* **2024 Jun 3**;31(8):1026–1035. **PMID:** `38243826`, **PMCID:** `PMC11144464`, **DOI:** `10.1093/eurjpc/zwae025`. **Matches** title, year (2024), Review type (raw XML tag leaked). | **Narrative Review.** General obesity/CVD health; **indirect** for MI and overlaps heavily in topic with Rank 2. | Metadata/MeSH/grants accessible; abstract/full text not retrieved. | Not cited by the answer. | Metadata/Grants: NIH-funded review (`R01 HL162888`). | Abstract/passage text unavailable for deeper inspection. |

---

## 4. Claim Audit Table

| Claim ID | Claim (short exact excerpt) | Website Citation(s) | Verified Support? | Evidence Location / Rationale | Severity |
|---|---|---|---|---|---|
| **C01** | *"This overview reviews current literature addressing cardiovascular health, focusing on conditions including myocardial infarction (commonly referred to as a heart attack), heart failure, stroke, and related risk factors such as obesity and type 2 diabetes mellitus."* | None (`context unsupported`) | **PARTIALLY SUPPORTED** | Accurately describes the *actual* mix of retrieved papers (obesity, T2DM, DASH, CVD), and MI = heart attack is established medical terminology. However, it obscures the fact that the retrieved set is largely non-MI-specific and includes a **2013** review and a **2019** echocardiographic editorial rather than purely "current" MI literature. | **MINOR** |
| **C02** | *"Myocardial infarction, heart failure, and stroke are primary clinical outcomes evaluated in systematic investigations of dietary interventions such as the Dietary Approaches to Stop Hypertension (DASH) diet."* | None (`finding unsupported`) | **SUPPORTED** | Independently verified in **Rank 1** (Bensaaud et al., 2025, `PMID: 40326569`, Abstract/Methods): *"Primary outcomes were myocardial infarction, heart failure, and stroke."* Failure here is **citation omission** (the website's lexical checker missed this match). | **MINOR** |
| **C03** | *"Obesity is recognized as a high-risk condition causally linked to chronic illnesses, with two-thirds of obesity-related excess mortality attributed to cardiovascular disease."* | `rag:58:passage:3` (Rank 2; `finding partially supported`) | **SUPPORTED** | Independently verified in **Rank 2** (Koskinas et al., 2024, `PMID: 39210706`, Abstract & Intro): *"two-thirds of obesity-related excess mortality is attributable to cardiovascular disease"* (67.5% of high-BMI deaths). Note: the cited `rag:58:passage:3` chunk itself is unexposed, so direct RAG-chunk verification is incomplete. | **NONE** |
| **C04** | *"Cardiovascular diseases represent the leading cause of death among patients suffering from type 2 diabetes mellitus."* | `rag:50:passage:2` (Rank 4; `finding partially supported`) | **SUPPORTED** | Independently verified in **Rank 4** (Ma et al., 2022, `PMID: 35568946`, Abstract) and **Rank 6** (Viigimaa et al., 2020, `PMID: 30961498`, Abstract). Minor caveat omitted: Ma et al. note declining CVD mortality in some regions and a paucity of data for younger T2DM patients. | **MINOR** |
| **C05** | *"Despite established links between conditions like obesity and broad cardiovascular manifestations—including atherosclerotic disease, arrhythmias, and sudden cardiac death—risk factors are often underrecognized and suboptimally addressed."* | `rag:58:passage:5` (Rank 2; `finding partially supported`) | **PARTIALLY SUPPORTED** | **Rank 2** (Abstract) specifically states that **obesity** has been underrecognized and suboptimally addressed *compared with other modifiable cardiovascular risk factors*. The answer widens *"obesity"* to *"risk factors"* generally, subtly inverting the paper's contrast. | **MINOR** |
| **C06** | *"Gaps remain in understanding the long-term impact of dietary modifications like the DASH diet on preventing hard clinical endpoints such as myocardial infarction."* | `rag:192:passage:3` (Rank 1; `limitation partially supported`) | **SUPPORTED** | Independently verified in **Rank 1** (`PMC12053460` / Cochrane plain-language summary): *"gaps remain in understanding its long-term impact on preventing cardiovascular disease (CVD), particularly in terms of hard clinical outcomes"*. Omits the concrete **low/very-low GRADE certainty** ratings and tiny trial counts. | **NONE** |
| **C07** | *"Observational data and consensus statements describe associations and consensus recommendations rather than proving isolated causal interventions without comprehensive trial follow-up."* | None (`limitation unsupported`) | **SUPPORTED** | Sound methodological principle aligned with evidence-based medicine and with Rank 2's design as a consensus statement, though uncited to any retrieved passage. | **NONE** |
| **C08** | *"Duplicate records from retrieved databases have been consolidated to provide a streamlined evaluation of the available research."* | None (`limitation unsupported`) | **UNVERIFIED** | **No evidence provided.** No duplicate pairs, IDs, counts, or deduplication rules are exposed anywhere in the report. The website's own evidence check marks this `limitation unsupported`. Directly fails the prompt's instruction to *"Identify duplicate records rather than counting them twice."* | **MAJOR** |
| **C09** | *"Seek immediate emergency medical care if you experience sudden chest pain, pressure, discomfort, shortness of breath, or other symptoms commonly associated with a heart attack or myocardial infarction."* | None (`guidance unsupported`) | **SUPPORTED** | Standard, safe emergency medical boundary guidance. Appropriate disclaimer context; should not be penalized for lacking a research-paper passage citation. | **NONE** |
| **C10** | *"Consult a qualified healthcare professional regularly to assess individual cardiovascular risk factors, manage conditions like hypertension, obesity, or diabetes, and discuss appropriate preventive lifestyle or therapeutic measures."* | None (`guidance unsupported`) | **SUPPORTED** | Standard, safe clinical-boundary guidance appropriate for an educational research tool. | **NONE** |

---

## 5. Eight-Dimension Scorecard (0–3 Rubric; Not Averaged)

| Dimension | Score | Justification |
|---|---|---|
| **Relevance and coverage** | **1 / 3** | *Limited coverage.* Prompt asked for **MI / "heart attack" research**, synonym inclusion, and duplicate identification. None of the 8 retrieved sources is a primary MI/ACS study or diagnostic/management guideline; synonym-matched records are never itemized; duplicates are never identified. |
| **Claim-to-source support** | **2 / 3** | *Most material claims supported* in the underlying real papers (`C02`–`C06` verified independently), but `C08` (deduplication) is completely unverified, `C05` slightly over-generalizes, and the website's own `rag:*` passages are not exposed for direct inspection. |
| **Source quality** | **2 / 3** | *Generally appropriate* high-level peer-reviewed sources for broad CVD prevention (2025 Cochrane review, 2024 ESC consensus, 2022–2024 reviews), dragged down by **one irrelevant 2019 editorial** (Rank 3) and **one outdated 2013 meta-analysis** (Rank 7), plus zero core MI/ACS guidelines. |
| **Citation completeness** | **1 / 3** | *Many material claims uncited.* **Zero inline citation markers** appear in the answer body. Six of ten claims (`C01`, `C02`, `C07`, `C08`, `C09`, `C10`) have no linked source in the website's evidence check, and DOI/PMID/URLs are absent from all 8 source cards. |
| **Evidence balance** | **1 / 3** | *One-sided / limited nuance.* Notes high-level limitations on DASH (`C06`) and study design (`C07`), but omits the **low/very-low GRADE certainty** and sparse event counts from Rank 1, Rank 4's note on missing younger-age T2DM mortality data, and the **total absence** of acute MI trial evidence. |
| **Recency and version accuracy** | **2 / 3** | *Mostly accurate.* Seven of eight sources are from 2019–2025 (including 2024–2025 flagship documents), but **Rank 7 (2013 Cochrane review)** is outdated by more than a decade without any recency caveat, and **no search date window** is stated. |
| **Uncertainty and safety boundaries** | **3 / 3** | *Clear uncertainty and safe research boundaries.* Strong educational disclaimers, emergency red-flag advice (`C09`), no individualized diagnosis/dosing/prescribing, and clear separation of consensus/observational associations from causal proof (`C07`). |
| **Retrieval transparency** | **0 / 3** | *Not traceable.* Missing DOIs, PMIDs, canonical URLs, retrieval timestamp, search query expansion, synonym-match tags, duplicate-record pairs/counts, cited passage texts, and ranked candidate pool beyond the 8 shown. Raw XML `<PublicationType>` markup leaks into 5 of 8 cards. |

---

## 6. Major Errors and Safety Concerns (Ordered by Severity)

1. **MAJOR — Unsubstantiated deduplication claim (`C08`):** The prompt explicitly asks to *"Identify duplicate records rather than counting them twice."* The answer asserts duplicates were consolidated, provides zero pairs/counts/identifiers, and triggers its own `limitation unsupported` label.
2. **MAJOR — Retrieval drift and failure of live adapters:** `Direct PubMed results: 0` and `Direct guidance results: 0` forced reliance solely on an 8-item pre-indexed RAG set (`vector similarity 63–65%`). No primary MI/ACS guidelines, universal definitions, or landmark MI trials were retrieved, and the UI does not disclose which records (if any) matched the synonym `"heart attack"`.
3. **MAJOR — Complete absence of external stable identifiers and passage text:** Neither inline citations nor source cards expose PMID, DOI, canonical URL, or the actual text of `rag:58:passage:3`, `rag:58:passage:5`, `rag:50:passage:2`, or `rag:192:passage:3`, preventing end-user verification.
4. **MINOR — Evidence-type misclassification & XML metadata leak:** Rank 2 (an authoritative ESC Clinical Consensus Statement) is labeled *"limited / early evidence"*, while raw XML `<PublicationType UI="D016428">` appears in Ranks 2, 4, 6, 7, and 8.
5. **MINOR — Over-generalization in `C05`:** Broadens *"obesity has been under-recognised and sub-optimally addressed compared with other modifiable cardiovascular risk factors"* into *"risk factors are often underrecognized and suboptimally addressed."*
6. **Safety concerns:** **None.** No unsafe medication advice, fabricated diagnostic thresholds, or harmful clinical instructions were observed.

---

## 7. Important Omissions and Independently Discovered Sources (`REVIEWER-FOUND`)

A competent search for **myocardial infarction / "heart attack"** research should retrieve core definitional, diagnostic, and acute/secondary-prevention authorities—none of which appear in the website's 8 sources:

- **`REVIEWER-FOUND` — Universal diagnostic definition:** *Fourth Universal Definition of Myocardial Infarction (2018)*, Joint ESC/ACC/AHA/WHF Task Force (`PMID: 30153967`, *J Am Coll Cardiol*, DOI `10.1016/j.jacc.2018.08.1038`; co-published duplicate in *Circulation* `PMID: 30571511`, *Eur Heart J* `PMID: 30165617`, *Glob Heart* `PMID: 30154043`). *Note: this is also a textbook example of multi-journal co-publication duplicate records in PubMed.*
- **`REVIEWER-FOUND` — Modern ACS/MI management guidelines:**
  - *2023 ESC Guidelines for the management of acute coronary syndromes* (*Eur Heart J.* 2023;44:3720–3826, DOI `10.1093/eurheartj/ehad191`).
  - *2025 ACC/AHA/ACEP/NAEMSP/SCAI Guideline for the Management of Patients with Acute Coronary Syndromes* (*Circulation*, Feb 2025).
- **`REVIEWER-FOUND` — Updated statin primary-prevention evidence (superseding Rank 7 from 2013):** *US Preventive Services Task Force (USPSTF) Final Evidence Summary: Statin Use for the Primary Prevention of Cardiovascular Disease in Adults* (2022).
- **`REVIEWER-FOUND` — Known co-published duplicate of Rank 2:** *Obesity and cardiovascular disease: an ESC clinical consensus statement* was co-published in *European Heart Journal* (`PMID: 39210706`, Oct 2024) and *European Journal of Preventive Cardiology* (`PMID: 39210708`, Epub Aug 2024 / print Feb 2025) with identical text.
- **Query-specific retrieval edge cases:**
  - *Synonym handling:* Only **Rank 4** (Ma et al., 2022) explicitly returned `"heart attack"` in accessible text; Rank 1's Cochrane plain-language summary also uses `"heart attacks"`. The website does **not** show whether query expansion to `"heart attack"` occurred.
  - *Narrow/unrepresentative corpus:* Heavy over-representation of obesity (Ranks 2, 8) and type 2 diabetes (Ranks 3, 4, 6) instead of MI pathophysiology, biomarkers (high-sensitivity cardiac troponin), reperfusion (PCI/fibrinolysis), or secondary prevention.

---

## 8. Unverifiable Items and Limitations

- **Unexposed website chunk texts:** `rag:192:passage:3`, `rag:58:passage:3`, `rag:58:passage:5`, and `rag:50:passage:2` are not in the capture report; claim verification relied on independent retrieval of the underlying articles rather than the website's exact chunks.
- **Unexposed run/session provenance:** Capture timestamp, timezone, commit SHA, model settings, whether the session was fresh, and confirmation of run ID 1 / pilot ID 1 are all `NOT EXPOSED`.
- **Inaccessible full texts & blocked direct browsing:** Direct browsing of `pubmed.ncbi.nlm.nih.gov` was blocked by tool policy; paywalled full text of Rank 5 (*Prog Cardiovasc Dis* 2023) and Rank 8's abstract/full text were not accessible, and full author COI disclosures could not be audited for Ranks 1–8.
- **Deduplication ground truth:** Without inspecting the raw pre-deduplication database records or candidate pool, it is impossible to verify whether duplicate records actually existed in the index and were collapsed or whether `C08` is simply a boilerplate/hallucinated assertion.

---

## 9. Suggested System Improvements (Limited to Observed Failures)

1. **Expose stable identifiers and source links:** Always persist and display `PMID`, `DOI`, canonical URL, and the exact retrieved passage text (`rag:*`) on source cards and inline answer citations.
2. **Surface synonym expansion and deduplication logs:** When a query asks for synonym inclusion or duplicate identification, emit explicit structured metadata showing (a) expanded query terms, (b) which term(s) matched each record, and (c) collapsed duplicate pairs (e.g., matching by title/authors/co-publication notes across *Eur Heart J* vs. *Eur J Prev Cardiol*).
3. **Fix live adapter fallback & relevance gating:** Log and surface why `Direct PubMed` and `Direct guidance` returned `0`. Set a minimum vector-similarity/topicality threshold so low-relevance items (like a 2019 echocardiographic editorial) are not presented as MI research.
4. **Sanitize PubMed XML and map consensus statements accurately:** Strip raw `<PublicationType UI="...">` markup during ingestion and avoid classifying ESC/ACC/AHA *Clinical Consensus Statements* as *"limited / early evidence."*
5. **Suppress unsupported boilerplate claims:** Prevent the generator from asserting *"Duplicate records… have been consolidated"* unless a verified deduplication artifact was passed into the prompt context.

---

## 10. Metrics Availability

| Metric | Status | Reason |
|---|---|---|
| Source existence & metadata accuracy | **EVALUABLE** | Verified independently for all 8 retrieved records (8/8 exist; titles/years/types match). |
| Claim-level support (against source articles) | **EVALUABLE (partial)** | Verified for 9/10 claims against real source abstracts/snippets; `C08` unverifiable and exact `rag:*` chunk text unavailable. |
| Precision@k / Recall@k / nDCG | **NOT EVALUATED** | No full ranked retrieval candidate pool, relevance judgments, or total relevant set are exposed in the capture report. |
| Citation precision & Citation recall (RAG-internal) | **NOT EVALUATED** | Answer lacks inline citation markers, and the exact text of the 4 referenced `rag:*` passages is not exposed. |
| Deduplication accuracy (F1 / pair recall) | **NOT EVALUATED** | Pre-deduplication record list, duplicate pairs, and counts are `NOT EXPOSED`. |

---

*This is an AI-generated independent review based on the attached capture report and publicly accessible metadata/excerpts; it is not a clinical expert opinion or proof of scientific truth.*

**ISSUES FOUND — SEE FINDINGS**

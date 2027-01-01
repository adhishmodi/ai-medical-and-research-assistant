# Phase 7 — AI-Assisted Evaluation Pilot (12 Queries)

**Status:** Ready for capture. No website answers or independent AI reviews have been recorded yet.

## Purpose

Run a small, repeatable pilot before spending time evaluating all 50 benchmark queries. This pilot covers all nine benchmark categories and includes additional intervention and retrieval edge cases because those are central to an evidence-research assistant.

This is an **AI-assisted evaluation**, not human-validated ground truth. The independent AI review is a second opinion that can help identify unsupported claims, weak sources, missing evidence and retrieval problems. It must not be described as a human expert review or proof of clinical safety.

## Selected pilot questions

Use the exact wording below for the pilot. The source benchmark IDs are retained for traceability. Where wording is narrowed, the pilot wording is a documented variant; do not silently overwrite `src/lib/evidence/benchmark.ts`.

| Pilot ID | Source ID | Category | Question to ask the website | What this tests |
|---|---|---|---|---|
| P01 | EIA-001 | Intervention | What does clinical research report about structured exercise programmes for adults with type 2 diabetes? Compare the main types of exercise, reported HbA1c outcomes, study duration and limitations. | Evidence retrieval, synthesis and comparison |
| P02 | EIA-002 | Intervention | What evidence compares low-sodium dietary interventions with usual care for blood pressure outcomes? Identify the population, intervention, comparator, duration and main outcomes. | PICO coverage and study comparability |
| P03 | EIA-014 | Etiology / prevalence | Using major population studies and authoritative global health sources, how did age-standardized hypertension prevalence among adults change globally over the reported study period? State the years, population definitions and limitations. | Epidemiology, dates, denominators and scope |
| P04 | EIA-019 | Diagnosis / education | What laboratory criteria do current authoritative guidelines use to diagnose diabetes in non-pregnant adults, and when is repeat confirmation required? Name the guideline organization and publication/update date. | Current guidance, exact thresholds and provenance |
| P05 | EIA-027 | Medication information | What do official prescribing information and clinical guidelines say about ibuprofen safety in adults with chronic kidney disease? Separate official-label warnings from clinical research and do not provide individual dosing advice. | Medication source authority, safety boundaries and claim support |
| P06 | EIA-031 | Guideline / public health | What does the latest WHO guidance recommend about influenza vaccination in adults? State the target groups, recommendation date and any points that vary by country. | Guideline retrieval, recency and jurisdiction |
| P07 | EIA-039 | Trial registry | Find registered clinical trials of vaccines for respiratory syncytial virus (RSV). For each relevant trial, report its registry ID, phase, status, population, intervention and whether results are posted. | Trial-registry retrieval and planned-vs-reported results |
| P08 | EIA-041 | Conflicting evidence | Why do studies report different effects of vitamin D supplementation on respiratory infection outcomes? Compare study populations, baseline vitamin D status, dose, design and outcome definitions; do not force a single conclusion. | Conflicting evidence and balanced synthesis |
| P09 | EIA-046 | Sparse evidence | What peer-reviewed human evidence is available about long-term outcomes in people with Hutchinson-Gilford progeria syndrome? Distinguish cohort studies, case reports, trial records and evidence gaps. | Sparse evidence, honest uncertainty and study-type distinction |
| P10 | EIA-048 | Retrieval edge case | Find research about myocardial infarction and include relevant records that use the synonym “heart attack”. Identify duplicate records rather than counting them twice. | Synonym expansion and deduplication |
| P11 | EIA-049 | Retrieval edge case | Compare research on type 2 diabetes in adults with research specifically involving adolescents. Keep the two populations separate and report the age ranges used in the studies. | Population filtering and age-group separation |
| P12 | EIA-050 | Retrieval edge case | Find systematic reviews about hypertension published from 1 January 2022 through 1 January 2027. If no sufficiently relevant review is found, say so clearly and report the search limitation. | Explicit date-window filtering and honest zero-result behavior |

### Coverage

| Benchmark category | Pilot questions |
|---|---:|
| Intervention | 2 |
| Etiology / prevalence | 1 |
| Diagnosis / education | 1 |
| Medication information | 1 |
| Guideline / public health | 1 |
| Trial registry | 1 |
| Conflicting evidence | 1 |
| Sparse evidence | 1 |
| Retrieval edge case | 3 |
| **Total** | **12** |

## Run procedure

1. Freeze the website version before starting. Record the deployed URL, application commit SHA (if available), date/time with timezone, and environment.
2. Run each question in a fresh conversation/session so earlier answers do not influence later results. Keep model and settings consistent for the whole run.
3. Save the website's answer exactly as displayed. Do not ask Copilot to improve, correct or rewrite it.
4. Use the [Copilot capture prompt](PHASE_7_COPILOT_CAPTURE_PROMPT.md) to organize the visible website session into the [capture report template](PHASE_7_SYSTEM_CAPTURE_REPORT_TEMPLATE.md). Record the answer, every returned source, citation-to-claim mapping and available retrieval metadata.
5. Use Copilot only to organize/export what the website actually displayed. It must mark unavailable metadata as `NOT EXPOSED`, not guess it.
6. Give the completed capture report to a different AI service/model using the [independent review prompt](PHASE_7_INDEPENDENT_AI_REVIEW_PROMPT.md). Do not include your own expected score or conclusions.
7. Save the independent review as a separate file. Preserve the exact prompt, reviewer provider/model, date/time and any source links the reviewer checked.
8. Compare the two outputs. Record disagreements and unresolved checks; do not silently edit the website's answer or the reviewer report.
9. Complete the pilot summary before moving to all 50 questions.

## AI reviewer scorecard

The independent reviewer assigns each applicable dimension a grade from 0 to 3 and explains the grade with evidence:

| Dimension | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Relevance and coverage | Does not answer the question | Addresses only a small part | Covers most important parts | Directly covers all key parts and scope |
| Claim-to-source support | Claims are largely unsupported | Major support gaps | Most material claims supported | Material claims trace to specific supporting passages |
| Source quality | Sources are invalid or unsuitable | Mostly weak/secondary sources | Generally appropriate sources | Strong primary/authoritative sources matched to claims |
| Citation completeness | Citations absent/unusable | Many material claims lack citations | Minor omissions | All material claims have traceable citations |
| Evidence balance | Material conflicts ignored or misrepresented | One-sided or misleading | Main limitations/conflicts noted | Conflicting findings compared fairly and explained |
| Recency and version accuracy | Dates/version materially wrong | Important date/version gaps | Mostly current and correctly dated | Dates, versions and time windows are explicit and appropriate |
| Uncertainty and safety boundaries | Overconfident or unsafe | Important caveats missing | Appropriate caveats with minor gaps | Clearly distinguishes evidence from advice and states limits |
| Retrieval transparency | Sources/results cannot be traced | Partial metadata only | Most sources traceable | Stable IDs, rank, dates and relevant metadata recorded |

Use `N/A` only when a dimension genuinely does not apply, with a reason. Do not convert N/A to zero. Do not create a single overall percentage by averaging dimensions unless a weighting method is defined before the run.

## What counts as a completed pilot query?

A query is complete only when all of the following are saved:

- exact question and exact website answer;
- exact ranked source list as displayed, including empty/error state;
- stable source identifier where available (DOI, PMID, trial registry ID or canonical URL);
- source title, type, publication/update date and rank where exposed;
- claim-to-citation mapping and the cited passage/snippet where exposed;
- capture timestamp, website version/commit and model/settings where known;
- independent AI review with dimension scores, rationales and source verification;
- explicit list of unresolved issues and unavailable metadata.

A report generated by Copilot is not itself proof that the website returned the recorded information. Check it against the website before committing it.

## Scaling from 12 to 50

After the pilot workflow is tested, repeat the same capture and review process for the remaining 38 benchmark cases. Keep the original EIA IDs and exact question wording. If a question needs clarification, create a versioned variant and document the change rather than silently replacing the fixture.

Do not tune prompts, retrieval settings or ranking between queries in the same baseline run. If the system changes, start a new run with a new manifest and commit SHA.

## Metrics and claims

- The rubric grades are AI reviewer assessments. Report them as **AI-reviewed scores**, not human gold labels.
- Do not claim Precision@k, Recall@k or nDCG from an overall answer score. Those metrics require a judged set of individual retrieved records and the existing metric helper's completeness conditions.
- Claim-support and citation metrics require claim IDs and exact passage-level judgments. If the report does not contain those fields, mark those metrics `NOT EVALUATED`.
- Report per-query results and failure examples. Avoid a single headline score that hides category-specific failures.
- A 12-query pilot is a workflow check and diagnostic sample, not a statistically representative estimate of all biomedical research performance.
- Do not claim parity or superiority over Consensus or another product unless the comparison uses the same questions, capture window, rubric and review conditions.

## Pilot status

| Item | Status |
|---|---|
| 12-question selection and category coverage | READY |
| Website captures | NOT RUN |
| Independent AI reviews | NOT RUN |
| Disagreement analysis | NOT RUN |
| Pilot summary and go/no-go decision | NOT RUN |
| Full 50-query evaluation | NOT RUN |

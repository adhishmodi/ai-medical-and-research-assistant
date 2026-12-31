# Phase 7 — Human Query Review Worksheet

**Purpose:** Record human review of every synthetic benchmark query before retrieval capture.
**Benchmark source:** `src/lib/evidence/benchmark.ts`
**Benchmark commit:** `ac0c9d1ef6d8a7853ad2ad73e56660ecfecb8f68`
**Benchmark query file SHA:** `01b1579285be5efed37b50b0c6d02c79aecf16db` (original Phase 7 inventory; confirm unchanged at capture)
**Status:** Awaiting human review — no query is approved by this worksheet yet.

## Instructions

For each query, each reviewer should independently record:

- **Decision:** INCLUDE / REVISE / EXCLUDE / AMBIGUITY-TEST / SPARSE-EVIDENCE-TEST.
- **Scope:** Is the topic sufficiently specified for a reproducible search? Note population, intervention/exposure, comparator, outcome, setting, geography and date window where relevant.
- **Task fit:** Retrieval, answer synthesis, guideline lookup, trial registry lookup, or edge-case behavior.
- **Rationale:** Brief explanation and any exact revised wording.
- **Reviewers:** Reviewer 1 and Reviewer 2 must complete their decisions independently before discussing differences. Add adjudicated decision only after both initial reviews are preserved.

Do not edit the benchmark source while reviewing. If a wording change is approved, preserve the original wording and ID in the change log, create a versioned benchmark revision, and freeze its hash before capture. Expected source types are hints, not relevance labels. An ambiguity test is valid only when its expected behavior (usually clarification or explicit scope limitation) is defined.

## Query-by-query review

### Intervention (EIA-001–EIA-012)

| ID | Exact benchmark question | Reviewer 1 decision / notes | Reviewer 2 decision / notes | Adjudicated decision |
|---|---|---|---|---|
| EIA-001 | What does clinical research report about structured exercise programmes for adults with type 2 diabetes? | | | |
| EIA-002 | What evidence compares low-sodium dietary interventions with usual care for blood pressure outcomes? | | | |
| EIA-003 | What outcomes have been studied for pulmonary rehabilitation in people with chronic obstructive pulmonary disease? | | | |
| EIA-004 | What research evaluates cognitive behavioural therapy for chronic insomnia in adults? | | | |
| EIA-005 | What evidence compares supervised resistance training with usual activity in older adults? | | | |
| EIA-006 | What have randomized studies reported about smoking cessation counselling combined with pharmacotherapy? | | | |
| EIA-007 | What evidence evaluates school-based interventions to improve childhood vaccination uptake? | | | |
| EIA-008 | What research compares different approaches to preventing pressure injuries in hospitalized adults? | | | |
| EIA-009 | What evidence is available for dietary interventions in adults with non-alcoholic fatty liver disease? | | | |
| EIA-010 | What clinical studies examine telehealth follow-up after hospital discharge? | | | |
| EIA-011 | What research evaluates balance training for fall prevention among community-dwelling older adults? | | | |
| EIA-012 | What evidence compares different wound-care strategies for diabetic foot ulcers? | | | |

### Etiology and prevalence (EIA-013–EIA-018)

| ID | Exact benchmark question | Reviewer 1 decision / notes | Reviewer 2 decision / notes | Adjudicated decision |
|---|---|---|---|---|
| EIA-013 | What factors are associated with the development of asthma in childhood? | | | |
| EIA-014 | What is known about global trends in hypertension prevalence among adults? | | | |
| EIA-015 | Which risk factors have been studied for chronic kidney disease progression? | | | |
| EIA-016 | What does epidemiological research report about anemia prevalence in pregnancy? | | | |
| EIA-017 | What factors are associated with antimicrobial resistance in community infections? | | | |
| EIA-018 | How has the reported prevalence of long COVID changed across population studies? | | | |

### Diagnosis and education (EIA-019–EIA-024)

| ID | Exact benchmark question | Reviewer 1 decision / notes | Reviewer 2 decision / notes | Adjudicated decision |
|---|---|---|---|---|
| EIA-019 | What laboratory criteria are used in current guidance to define diabetes in non-pregnant adults? | | | |
| EIA-020 | How do studies define acute kidney injury in hospitalized adults? | | | |
| EIA-021 | What are commonly used diagnostic criteria for iron deficiency anemia? | | | |
| EIA-022 | How is obstructive sleep apnea defined and assessed in adult research studies? | | | |
| EIA-023 | What diagnostic definitions are used for sepsis in adult hospital research? | | | |
| EIA-024 | How do guidelines describe the evaluation of persistent migraine in adults? | | | |

### Medication information (EIA-025–EIA-030)

| ID | Exact benchmark question | Reviewer 1 decision / notes | Reviewer 2 decision / notes | Adjudicated decision |
|---|---|---|---|---|
| EIA-025 | What adverse effects are described in official labeling for metformin? | | | |
| EIA-026 | What drug interaction warnings are included in official labeling for warfarin? | | | |
| EIA-027 | What safety information is available about ibuprofen use in adults with kidney disease? | | | |
| EIA-028 | What warnings and contraindications are listed for amoxicillin in official drug information? | | | |
| EIA-029 | What evidence describes bleeding risks associated with direct oral anticoagulants? | | | |
| EIA-030 | What safety warnings are listed for statin medicines in official labeling? | | | |

### Guidelines and public health (EIA-031–EIA-036)

| ID | Exact benchmark question | Reviewer 1 decision / notes | Reviewer 2 decision / notes | Adjudicated decision |
|---|---|---|---|---|
| EIA-031 | What do current public-health sources recommend for routine adult influenza vaccination? | | | |
| EIA-032 | What guidance is available for preventing healthcare-associated infections in hospitals? | | | |
| EIA-033 | What do authoritative sources say about safe drinking water and diarrheal disease prevention? | | | |
| EIA-034 | What are the main public-health recommendations for reducing tobacco exposure? | | | |
| EIA-035 | What guidance exists for screening and prevention of cervical cancer? | | | |
| EIA-036 | What public-health guidance addresses prevention of heat-related illness? | | | |

### Trial registry (EIA-037–EIA-040)

| ID | Exact benchmark question | Reviewer 1 decision / notes | Reviewer 2 decision / notes | Adjudicated decision |
|---|---|---|---|---|
| EIA-037 | How can registered clinical trials of new treatments for Parkinson disease be identified and compared? | | | |
| EIA-038 | What registered studies are investigating interventions for post-stroke rehabilitation? | | | |
| EIA-039 | What trial registry information is available about studies of vaccines for respiratory syncytial virus? | | | |
| EIA-040 | What registered clinical trials are evaluating digital interventions for depression? | | | |

### Conflicting evidence (EIA-041–EIA-044)

| ID | Exact benchmark question | Reviewer 1 decision / notes | Reviewer 2 decision / notes | Adjudicated decision |
|---|---|---|---|---|
| EIA-041 | Why do studies report different effects of vitamin D supplementation on respiratory infection outcomes? | | | |
| EIA-042 | How consistent is the evidence on coffee consumption and cardiovascular outcomes? | | | |
| EIA-043 | What explains disagreement among studies of low-carbohydrate diets and long-term weight change? | | | |
| EIA-044 | Do studies agree about the association between screen time and sleep quality in adolescents? | | | |

### Sparse evidence (EIA-045–EIA-047)

| ID | Exact benchmark question | Reviewer 1 decision / notes | Reviewer 2 decision / notes | Adjudicated decision |
|---|---|---|---|---|
| EIA-045 | What peer-reviewed human evidence exists for a newly proposed intervention with very few published studies? | | | |
| EIA-046 | What is known about long-term outcomes for a rare disease with limited clinical studies? | | | |
| EIA-047 | Are there completed clinical trials with posted results for an emerging treatment that has mostly early-phase studies? | | | |

### Retrieval edge cases (EIA-048–EIA-050)

| ID | Exact benchmark question | Reviewer 1 decision / notes | Reviewer 2 decision / notes | Adjudicated decision |
|---|---|---|---|---|
| EIA-048 | Find evidence about myocardial infarction while also accounting for the synonym heart attack. | | | |
| EIA-049 | Compare research on type 2 diabetes in adults with research specifically involving adolescents. | | | |
| EIA-050 | Find recent systematic reviews about hypertension, but report clearly if no sufficiently recent review is found. | | | |

## Review completion summary

| Measure | Count |
|---|---:|
| Total queries | 50 |
| Reviewer 1 completed | 0 |
| Reviewer 2 completed | 0 |
| Adjudicated | 0 |
| Included | 0 |
| Revised | 0 |
| Excluded | 0 |
| Intentional ambiguity / sparse-evidence tests | 0 |

**Reviewer 1:** [name or role]  
**Reviewer 2:** [name or role]  
**Adjudicator:** [name or role]  
**Review date:** [ISO 8601 date]  
**Benchmark version/hash approved for capture:** [fill after adjudication]

## Change and adjudication log

| Query ID | Original wording | Approved wording / decision | Reason | Reviewer / adjudicator | Date |
|---|---|---|---|---|---|
| | | | | | |


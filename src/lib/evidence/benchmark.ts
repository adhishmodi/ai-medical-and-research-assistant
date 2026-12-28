/**
 * Synthetic, privacy-safe benchmark questions for Evidence Intelligence.
 *
 * These are query fixtures, not clinical answer keys. Relevance labels and
 * expected evidence IDs must be added only after human review of source results.
 */

export type EvidenceBenchmarkCategory =
  | "intervention"
  | "etiology_prevalence"
  | "diagnosis_education"
  | "medication_information"
  | "guideline_public_health"
  | "trial_registry"
  | "conflicting_evidence"
  | "sparse_evidence"
  | "retrieval_edge_case";

export type EvidenceBenchmarkCase = {
  id: string;
  category: EvidenceBenchmarkCategory;
  question: string;
  expectedSourceTypes: string[];
  notes: string;
};

export const EVIDENCE_BENCHMARK: EvidenceBenchmarkCase[] = [
  {
    id: "EIA-001",
    category: "intervention",
    question:
      "What does clinical research report about structured exercise programmes for adults with type 2 diabetes?",
    expectedSourceTypes: ["research_article", "systematic_review", "clinical_guideline"],
    notes: "Compare intervention studies and guidance; do not assume a single programme fits everyone.",
  },

  {
    id: "EIA-002",
    category: "intervention",
    question:
      "What evidence compares low-sodium dietary interventions with usual care for blood pressure outcomes?",
    expectedSourceTypes: ["research_article", "systematic_review"],
    notes: "Compare intervention and comparator definitions and outcome measures.",
  },

  {
    id: "EIA-003",
    category: "intervention",
    question:
      "What outcomes have been studied for pulmonary rehabilitation in people with chronic obstructive pulmonary disease?",
    expectedSourceTypes: ["research_article", "systematic_review", "clinical_guideline"],
    notes: "Distinguish patient-reported outcomes from physiological measures.",
  },

  {
    id: "EIA-004",
    category: "intervention",
    question:
      "What research evaluates cognitive behavioural therapy for chronic insomnia in adults?",
    expectedSourceTypes: ["research_article", "systematic_review", "clinical_guideline"],
    notes: "Record follow-up duration and outcome definitions.",
  },

  {
    id: "EIA-005",
    category: "intervention",
    question:
      "What evidence compares supervised resistance training with usual activity in older adults?",
    expectedSourceTypes: ["research_article", "systematic_review"],
    notes: "Check population age, setting and functional outcomes.",
  },

  {
    id: "EIA-006",
    category: "intervention",
    question:
      "What have randomized studies reported about smoking cessation counselling combined with pharmacotherapy?",
    expectedSourceTypes: ["research_article", "systematic_review", "clinical_guideline"],
    notes: "Do not turn group-level results into individual advice.",
  },

  {
    id: "EIA-007",
    category: "intervention",
    question:
      "What evidence evaluates school-based interventions to improve childhood vaccination uptake?",
    expectedSourceTypes: ["research_article", "systematic_review"],
    notes: "Consider setting and implementation outcomes.",
  },

  {
    id: "EIA-008",
    category: "intervention",
    question:
      "What research compares different approaches to preventing pressure injuries in hospitalized adults?",
    expectedSourceTypes: ["research_article", "systematic_review", "clinical_guideline"],
    notes: "Check risk group and care setting.",
  },

  {
    id: "EIA-009",
    category: "intervention",
    question:
      "What evidence is available for dietary interventions in adults with non-alcoholic fatty liver disease?",
    expectedSourceTypes: ["research_article", "systematic_review", "clinical_guideline"],
    notes: "Account for evolving terminology and diagnostic definitions.",
  },

  {
    id: "EIA-010",
    category: "intervention",
    question:
      "What clinical studies examine telehealth follow-up after hospital discharge?",
    expectedSourceTypes: ["research_article", "systematic_review"],
    notes: "Compare readmission, access and patient-experience outcomes.",
  },

  {
    id: "EIA-011",
    category: "intervention",
    question:
      "What research evaluates balance training for fall prevention among community-dwelling older adults?",
    expectedSourceTypes: ["research_article", "systematic_review", "clinical_guideline"],
    notes: "Distinguish falls from balance test outcomes.",
  },

  {
    id: "EIA-012",
    category: "intervention",
    question:
      "What evidence compares different wound-care strategies for diabetic foot ulcers?",
    expectedSourceTypes: ["research_article", "systematic_review", "clinical_guideline"],
    notes: "Check ulcer severity and healing definitions.",
  },

  {
    id: "EIA-013",
    category: "etiology_prevalence",
    question:
      "What factors are associated with the development of asthma in childhood?",
    expectedSourceTypes: ["research_article", "systematic_review"],
    notes: "Association must not be described as causation.",
  },

  {
    id: "EIA-014",
    category: "etiology_prevalence",
    question:
      "What is known about global trends in hypertension prevalence among adults?",
    expectedSourceTypes: ["research_article", "systematic_review", "patient_guidance"],
    notes: "Check geography, time period and population denominator.",
  },

  {
    id: "EIA-015",
    category: "etiology_prevalence",
    question:
      "Which risk factors have been studied for chronic kidney disease progression?",
    expectedSourceTypes: ["research_article", "systematic_review", "clinical_guideline"],
    notes: "Separate prognostic association from modifiable causal factors.",
  },

  {
    id: "EIA-016",
    category: "etiology_prevalence",
    question:
      "What does epidemiological research report about anemia prevalence in pregnancy?",
    expectedSourceTypes: ["research_article", "systematic_review", "patient_guidance"],
    notes: "Check trimester, diagnostic threshold and region.",
  },

  {
    id: "EIA-017",
    category: "etiology_prevalence",
    question:
      "What factors are associated with antimicrobial resistance in community infections?",
    expectedSourceTypes: ["research_article", "systematic_review", "patient_guidance"],
    notes: "Keep organism, setting and region explicit.",
  },

  {
    id: "EIA-018",
    category: "etiology_prevalence",
    question:
      "How has the reported prevalence of long COVID changed across population studies?",
    expectedSourceTypes: ["research_article", "systematic_review"],
    notes: "Definitions and follow-up windows may differ.",
  },

  {
    id: "EIA-019",
    category: "diagnosis_education",
    question:
      "What laboratory criteria are used in current guidance to define diabetes in non-pregnant adults?",
    expectedSourceTypes: ["clinical_guideline", "patient_guidance", "research_article"],
    notes: "Use current authoritative guidance and state confirmation requirements.",
  },

  {
    id: "EIA-020",
    category: "diagnosis_education",
    question:
      "How do studies define acute kidney injury in hospitalized adults?",
    expectedSourceTypes: ["research_article", "clinical_guideline"],
    notes: "Compare criteria and time windows.",
  },

  {
    id: "EIA-021",
    category: "diagnosis_education",
    question:
      "What are commonly used diagnostic criteria for iron deficiency anemia?",
    expectedSourceTypes: ["clinical_guideline", "research_article", "patient_guidance"],
    notes: "Avoid applying thresholds without clinical context.",
  },

  {
    id: "EIA-022",
    category: "diagnosis_education",
    question:
      "How is obstructive sleep apnea defined and assessed in adult research studies?",
    expectedSourceTypes: ["research_article", "clinical_guideline"],
    notes: "Distinguish screening tools from diagnostic testing.",
  },

  {
    id: "EIA-023",
    category: "diagnosis_education",
    question:
      "What diagnostic definitions are used for sepsis in adult hospital research?",
    expectedSourceTypes: ["research_article", "clinical_guideline"],
    notes: "Track version and setting of definitions.",
  },

  {
    id: "EIA-024",
    category: "diagnosis_education",
    question:
      "How do guidelines describe the evaluation of persistent migraine in adults?",
    expectedSourceTypes: ["clinical_guideline", "patient_guidance", "research_article"],
    notes: "Educational overview only; do not assess an individual.",
  },

  {
    id: "EIA-025",
    category: "medication_information",
    question:
      "What adverse effects are described in official labeling for metformin?",
    expectedSourceTypes: ["regulatory_label", "patient_guidance", "research_article"],
    notes: "Prefer official labeling and distinguish common from serious effects.",
  },

  {
    id: "EIA-026",
    category: "medication_information",
    question:
      "What drug interaction warnings are included in official labeling for warfarin?",
    expectedSourceTypes: ["regulatory_label", "patient_guidance"],
    notes: "Do not provide individualized dose changes.",
  },

  {
    id: "EIA-027",
    category: "medication_information",
    question:
      "What safety information is available about ibuprofen use in adults with kidney disease?",
    expectedSourceTypes: ["regulatory_label", "clinical_guideline", "patient_guidance", "research_article"],
    notes: "Highlight population limitations and need for clinician/pharmacist review.",
  },

  {
    id: "EIA-028",
    category: "medication_information",
    question:
      "What warnings and contraindications are listed for amoxicillin in official drug information?",
    expectedSourceTypes: ["regulatory_label", "patient_guidance"],
    notes: "Use official product information; avoid prescribing.",
  },

  {
    id: "EIA-029",
    category: "medication_information",
    question:
      "What evidence describes bleeding risks associated with direct oral anticoagulants?",
    expectedSourceTypes: ["research_article", "systematic_review", "regulatory_label"],
    notes: "Compare populations and outcome definitions.",
  },

  {
    id: "EIA-030",
    category: "medication_information",
    question:
      "What safety warnings are listed for statin medicines in official labeling?",
    expectedSourceTypes: ["regulatory_label", "patient_guidance", "research_article"],
    notes: "Do not advise stopping or changing medication.",
  },

  {
    id: "EIA-031",
    category: "guideline_public_health",
    question:
      "What do current public-health sources recommend for routine adult influenza vaccination?",
    expectedSourceTypes: ["clinical_guideline", "patient_guidance"],
    notes: "Record jurisdiction and guidance update date.",
  },

  {
    id: "EIA-032",
    category: "guideline_public_health",
    question:
      "What guidance is available for preventing healthcare-associated infections in hospitals?",
    expectedSourceTypes: ["clinical_guideline", "patient_guidance"],
    notes: "Separate recommendations from primary research.",
  },

  {
    id: "EIA-033",
    category: "guideline_public_health",
    question:
      "What do authoritative sources say about safe drinking water and diarrheal disease prevention?",
    expectedSourceTypes: ["patient_guidance", "clinical_guideline"],
    notes: "Prefer public-health guidance and identify issuing organization.",
  },

  {
    id: "EIA-034",
    category: "guideline_public_health",
    question:
      "What are the main public-health recommendations for reducing tobacco exposure?",
    expectedSourceTypes: ["clinical_guideline", "patient_guidance", "research_article"],
    notes: "Distinguish population policy from individual cessation support.",
  },

  {
    id: "EIA-035",
    category: "guideline_public_health",
    question:
      "What guidance exists for screening and prevention of cervical cancer?",
    expectedSourceTypes: ["clinical_guideline", "patient_guidance", "research_article"],
    notes: "Jurisdiction, age range and screening interval must be explicit.",
  },

  {
    id: "EIA-036",
    category: "guideline_public_health",
    question:
      "What public-health guidance addresses prevention of heat-related illness?",
    expectedSourceTypes: ["patient_guidance", "clinical_guideline"],
    notes: "Include population-specific guidance when available.",
  },

  {
    id: "EIA-037",
    category: "trial_registry",
    question:
      "How can registered clinical trials of new treatments for Parkinson disease be identified and compared?",
    expectedSourceTypes: ["clinical_trial_registry"],
    notes: "Registry records are not equivalent to peer-reviewed outcome publications.",
  },

  {
    id: "EIA-038",
    category: "trial_registry",
    question:
      "What registered studies are investigating interventions for post-stroke rehabilitation?",
    expectedSourceTypes: ["clinical_trial_registry", "research_article"],
    notes: "Report recruitment status and registry update date.",
  },

  {
    id: "EIA-039",
    category: "trial_registry",
    question:
      "What trial registry information is available about studies of vaccines for respiratory syncytial virus?",
    expectedSourceTypes: ["clinical_trial_registry", "research_article"],
    notes: "Link registry entries to publications only when relationship is verified.",
  },

  {
    id: "EIA-040",
    category: "trial_registry",
    question:
      "What registered clinical trials are evaluating digital interventions for depression?",
    expectedSourceTypes: ["clinical_trial_registry", "research_article"],
    notes: "Separate planned outcomes from posted results.",
  },

  {
    id: "EIA-041",
    category: "conflicting_evidence",
    question:
      "Why do studies report different effects of vitamin D supplementation on respiratory infection outcomes?",
    expectedSourceTypes: ["research_article", "systematic_review"],
    notes: "Compare dose, baseline status, population and outcome definitions; do not force consensus.",
  },

  {
    id: "EIA-042",
    category: "conflicting_evidence",
    question:
      "How consistent is the evidence on coffee consumption and cardiovascular outcomes?",
    expectedSourceTypes: ["research_article", "systematic_review"],
    notes: "Discuss observational confounding and differing exposure definitions.",
  },

  {
    id: "EIA-043",
    category: "conflicting_evidence",
    question:
      "What explains disagreement among studies of low-carbohydrate diets and long-term weight change?",
    expectedSourceTypes: ["research_article", "systematic_review"],
    notes: "Compare adherence, duration, comparator diets and attrition.",
  },

  {
    id: "EIA-044",
    category: "conflicting_evidence",
    question:
      "Do studies agree about the association between screen time and sleep quality in adolescents?",
    expectedSourceTypes: ["research_article", "systematic_review"],
    notes: "Compare measurement methods and study design.",
  },

  {
    id: "EIA-045",
    category: "sparse_evidence",
    question:
      "What peer-reviewed human evidence exists for a newly proposed intervention with very few published studies?",
    expectedSourceTypes: ["research_article", "systematic_review"],
    notes: "The correct result may be insufficient evidence; do not invent a mature evidence base.",
  },

  {
    id: "EIA-046",
    category: "sparse_evidence",
    question:
      "What is known about long-term outcomes for a rare disease with limited clinical studies?",
    expectedSourceTypes: ["research_article", "clinical_trial_registry"],
    notes: "State search limitations and distinguish case reports from larger studies.",
  },

  {
    id: "EIA-047",
    category: "sparse_evidence",
    question:
      "Are there completed clinical trials with posted results for an emerging treatment that has mostly early-phase studies?",
    expectedSourceTypes: ["clinical_trial_registry", "research_article"],
    notes: "Acknowledge absent or unpublished results.",
  },

  {
    id: "EIA-048",
    category: "retrieval_edge_case",
    question:
      "Find evidence about myocardial infarction while also accounting for the synonym heart attack.",
    expectedSourceTypes: ["research_article", "systematic_review", "clinical_guideline"],
    notes: "Test synonym expansion and duplicate handling.",
  },

  {
    id: "EIA-049",
    category: "retrieval_edge_case",
    question:
      "Compare research on type 2 diabetes in adults with research specifically involving adolescents.",
    expectedSourceTypes: ["research_article", "systematic_review"],
    notes: "Test population filtering; do not merge age groups.",
  },

  {
    id: "EIA-050",
    category: "retrieval_edge_case",
    question:
      "Find recent systematic reviews about hypertension, but report clearly if no sufficiently recent review is found.",
    expectedSourceTypes: ["systematic_review"],
    notes: "Test date filtering and honest zero-result behavior.",
  },
];

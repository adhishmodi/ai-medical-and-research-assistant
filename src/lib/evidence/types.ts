/**
 * Shared, provider-neutral contracts for the Evidence Intelligence pipeline.
 *
 * These types describe normalized evidence and provenance. They intentionally
 * do not change the existing AssistantAnswer API or runtime retrieval behavior.
 */

export type EvidenceSourceType =
  | "research_article"
  | "systematic_review"
  | "clinical_trial_registry"
  | "clinical_guideline"
  | "patient_guidance"
  | "regulatory_label"
  | "scholarly_metadata";

export type FullTextAccess = "not_checked" | "open" | "restricted" | "unavailable";

export type EvidenceRecord = {
  /** Stable internal identifier, independent of the source database. */
  id: string;
  /** Adapter identifier, e.g. pubmed, europe_pmc, clinicaltrials, who. */
  source: string;
  /** Every adapter that discovered this canonical record. */
  discoverySources?: string[];
  sourceType: EvidenceSourceType;
  title: string;
  authors?: string[];
  organization?: string;
  abstract?: string;
  publicationDate?: string;
  updatedDate?: string;
  identifiers: {
    pmid?: string;
    pmcid?: string;
    doi?: string;
    nctId?: string;
    sourceId?: string;
  };
  canonicalUrl: string;
  fullTextUrl?: string;
  fullTextAccess: FullTextAccess;
  license?: string;
  studyType?: string;
  journal?: string;
  retrievalQueryId: string;
  retrievedAt: string;
  relevanceSignals?: {
    lexical?: number;
    semantic?: number;
    metadata?: number;
    reranker?: number;
  };
};

export type EvidencePassage = {
  id: string;
  evidenceId: string;
  text: string;
  section?: string;
  pageOrLocation?: string;
  charStart?: number;
  charEnd?: number;
  /** Hash of the exact normalized passage used for provenance checks. */
  contentHash: string;
};

export type EvidenceExtractionBasis = "abstract" | "full_text" | "registry" | "guideline";

export type ExtractedOutcome = {
  name: string;
  resultText: string;
  /** Keep the source's reported expression; do not infer missing statistics. */
  numericResult?: string;
  timepoint?: string;
  /** Directional wording copied from the reported result; not an effect-size judgment. */
  effectDirection?: "increase" | "decrease" | "no_change" | "mixed" | "unclear";
  passageIds: string[];
};

export type ExtractedStudyEvidence = {
  evidenceId: string;
  extractionBasis: EvidenceExtractionBasis;
  population?: string;
  sampleSize?: number;
  setting?: string;
  intervention?: string;
  comparator?: string;
  outcomes: ExtractedOutcome[];
  studyDesign?: string;
  followUp?: string;
  limitations: string[];
  passages: EvidencePassage[];
  extractionStatus: "complete" | "partial" | "insufficient";
};

export type ClaimSupport = "direct" | "partial" | "contextual";

export type ClaimVerification = "verified" | "partially_supported" | "unsupported" | "conflicting";

export type AnswerClaim = {
  id: string;
  text: string;
  claimType: "finding" | "guidance" | "context" | "limitation";
  evidence: Array<{
    evidenceId: string;
    passageIds: string[];
    support: ClaimSupport;
    sourceUrl: string;
    sourceTitle: string;
  }>;
  verification: ClaimVerification;
};

export type EvidenceQueryPlan = {
  id: string;
  originalQuestion: string;
  questionType:
    | "intervention"
    | "etiology"
    | "diagnosis_education"
    | "prognosis"
    | "prevalence"
    | "medication_information"
    | "guideline"
    | "trial_status"
    | "general_research"
    | "other";
  concepts: string[];
  pico?: {
    population?: string;
    intervention?: string;
    comparator?: string;
    outcomes?: string[];
  };
  queries: Array<{
    source: string;
    query: string;
    purpose: string;
  }>;
  constraints: {
    dateFrom?: string;
    dateTo?: string;
    language?: string;
    studyTypes?: string[];
  };
};

export type SourceAdapterResult = {
  source: string;
  records: EvidenceRecord[];
  status: "ok" | "empty" | "unavailable" | "error";
  retrievedAt: string;
  latencyMs: number;
  errorCode?: string;
};

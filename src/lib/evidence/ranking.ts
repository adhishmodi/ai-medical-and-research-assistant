import type { EvidenceQueryPlan, EvidenceRecord } from "./types";

const STOP_WORDS = new Set([
  "a",
  "about",
  "after",
  "all",
  "also",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "between",
  "by",
  "can",
  "could",
  "did",
  "do",
  "does",
  "for",
  "from",
  "how",
  "in",
  "into",
  "is",
  "it",
  "may",
  "of",
  "on",
  "or",
  "the",
  "their",
  "these",
  "this",
  "to",
  "what",
  "when",
  "which",
  "with",
  "within",
  "would",
]);

function tokenize(value: string): string[] {
  return (value.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(
    (token) => token.length > 2 && !STOP_WORDS.has(token),
  );
}

function lexicalScores(records: EvidenceRecord[], question: string): number[] {
  const queryTerms = [...new Set(tokenize(question))];
  if (!queryTerms.length || !records.length) return records.map(() => 0);

  const documents = records.map((record) => [
    ...tokenize(record.title),
    ...tokenize(record.title),
    ...tokenize(record.abstract ?? ""),
  ]);
  const averageLength =
    documents.reduce((sum, doc) => sum + doc.length, 0) / documents.length || 1;
  const documentFrequency = new Map<string, number>();
  for (const term of queryTerms) {
    documentFrequency.set(term, documents.filter((doc) => doc.includes(term)).length);
  }

  return documents.map((doc) => {
    const frequencies = new Map<string, number>();
    for (const token of doc) {
      frequencies.set(token, (frequencies.get(token) ?? 0) + 1);
    }
    const lengthNorm = 1.2 * (1 - 0.75 + 0.75 * (doc.length / averageLength));
    const raw = queryTerms.reduce((sum, term) => {
      const tf = frequencies.get(term) ?? 0;
      if (!tf) return sum;
      const df = documentFrequency.get(term) ?? 0;
      const idf = Math.log(1 + (documents.length - df + 0.5) / (df + 0.5));
      return sum + idf * ((tf * 2.2) / (tf + lengthNorm));
    }, 0);
    return raw / (raw + 5);
  });
}

function metadataScore(record: EvidenceRecord, plan: EvidenceQueryPlan): number {
  const type = record.sourceType;
  switch (plan.questionType) {
    case "trial_status":
      return type === "clinical_trial_registry" ? 1 : 0.15;
    case "guideline":
      return type === "clinical_guideline" ? 1 : type === "patient_guidance" ? 0.85 : 0.2;
    case "medication_information":
      return type === "regulatory_label" ? 1 : type === "patient_guidance" ? 0.8 : 0.35;
    case "intervention":
    case "etiology":
    case "prognosis":
    case "prevalence":
      return type === "systematic_review" ? 0.95 : type === "research_article" ? 0.8 : 0.25;
    case "diagnosis_education":
      return type === "clinical_guideline" ? 0.95 : type === "research_article" ? 0.7 : 0.4;
    case "general_research":
      return type === "systematic_review" ? 0.9 : type === "research_article" ? 0.8 : 0.35;
    default:
      return 0.5;
  }
}

function withinDateConstraints(record: EvidenceRecord, plan: EvidenceQueryPlan): boolean {
  if (!plan.constraints.dateFrom && !plan.constraints.dateTo) return true;
  const year = Number(record.publicationDate?.slice(0, 4));
  if (!Number.isInteger(year)) return false;
  if (plan.constraints.dateFrom && year < Number(plan.constraints.dateFrom)) return false;
  if (plan.constraints.dateTo && year > Number(plan.constraints.dateTo)) return false;
  return true;
}

export type RankedEvidenceRecord = EvidenceRecord & {
  relevanceSignals: NonNullable<EvidenceRecord["relevanceSignals"]> & { combined: number };
};

/** Transparent weighted fusion. Missing semantic scores are excluded and weights renormalized. */
export function rankEvidenceRecords(
  records: EvidenceRecord[],
  plan: EvidenceQueryPlan,
  semanticByUrl: ReadonlyMap<string, number> = new Map(),
): RankedEvidenceRecord[] {
  const eligible = records.filter((record) => withinDateConstraints(record, plan));
  const lexical = lexicalScores(eligible, plan.originalQuestion);
  return eligible
    .map((record, index) => {
      const lexicalScore = lexical[index] ?? 0;
      const semanticValue = semanticByUrl.get(record.canonicalUrl);
      const semanticScore =
        typeof semanticValue === "number" && Number.isFinite(semanticValue)
          ? Math.max(0, Math.min(1, semanticValue))
          : undefined;
      const metadata = metadataScore(record, plan);
      const weights =
        semanticScore === undefined
          ? { lexical: 0.85, metadata: 0.15 }
          : { lexical: 0.65, semantic: 0.25, metadata: 0.1 };
      const combined =
        lexicalScore * weights.lexical +
        (semanticScore ?? 0) * (weights.semantic ?? 0) +
        metadata * weights.metadata;
      return {
        ...record,
        relevanceSignals: {
          lexical: Number(lexicalScore.toFixed(4)),
          ...(semanticScore !== undefined ? { semantic: Number(semanticScore.toFixed(4)) } : {}),
          metadata: Number(metadata.toFixed(4)),
          combined: Number(combined.toFixed(4)),
        },
      };
    })
    .sort((a, b) => b.relevanceSignals.combined - a.relevanceSignals.combined);
}

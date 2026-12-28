import type { EvidenceQueryPlan } from "./types";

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

const SYNONYMS: Array<[RegExp, string]> = [
  [/\bmyocardial infarction\b/i, "heart attack"],
  [/\bheart attack\b/i, "myocardial infarction"],
  [/\bhigh blood pressure\b/i, "hypertension"],
  [/\bhypertension\b/i, "high blood pressure"],
  [/\btype 2 diabetes\b/i, "type 2 diabetes mellitus"],
  [/\btype 2 diabetes mellitus\b/i, "type 2 diabetes"],
  [/\bchronic obstructive pulmonary disease\b/i, "COPD"],
  [/\bCOPD\b/i, "chronic obstructive pulmonary disease"],
  [/\brandomized\b/i, "randomised"],
  [/\brandomised\b/i, "randomized"],
];

function inferQuestionType(question: string): EvidenceQueryPlan["questionType"] {
  const q = question.toLowerCase();
  if (
    /\b(trial registry|registered trial|clinicaltrials\.gov|recruiting|recruitment status|posted results)\b/.test(
      q,
    )
  ) {
    return "trial_status";
  }
  if (
    /\b(guidelines?|recommendations?|public health|screening guidance|vaccination guidance)\b/.test(
      q,
    )
  ) {
    return "guideline";
  }
  if (
    /\b(medicine|medication|drug|dose|dosage|side effects?|adverse effects?|interaction|contraindication|labeling)\b/.test(
      q,
    )
  ) {
    return "medication_information";
  }
  if (/\b(prevalence|incidence|how common|burden of disease)\b/.test(q)) return "prevalence";
  if (/\b(prognosis|survival|long.term outcome|disease progression)\b/.test(q)) return "prognosis";
  if (/\b(diagnos|diagnostic criteria|laboratory criteria|definition of)\b/.test(q)) {
    return "diagnosis_education";
  }
  if (/\b(cause|etiology|risk factor|associated with|why do)\b/.test(q)) return "etiology";
  if (
    /\b(intervention|treatment|therapy|effectiveness|efficacy|effect of|does .* improve|prevent)\b/.test(
      q,
    )
  ) {
    return "intervention";
  }
  if (/\b(research|study|studies|evidence|literature|paper|publication|compare)\b/.test(q)) {
    return "general_research";
  }
  return "other";
}

function extractConcepts(question: string): string[] {
  const tokens = question.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? [];
  const concepts = tokens.filter((token) => token.length > 2 && !STOP_WORDS.has(token));
  return [...new Set(concepts)].slice(0, 16);
}

function extractPico(question: string): EvidenceQueryPlan["pico"] | undefined {
  const pico: NonNullable<EvidenceQueryPlan["pico"]> = {};
  const population = question.match(
    /\b(?:in|among)\s+((?:adults?|children|adolescents|older adults|pregnant women|older people)(?:\s+with\s+[a-z -]+)?)/i,
  );
  if (population?.[1]) pico.population = population[1].trim();

  const intervention =
    question.match(
      /\b(?:effect|effects|efficacy|effectiveness|impact)\s+of\s+(.+?)\s+on\b/i,
    )?.[1] ??
    question.match(/\b(?:does|do|can)\s+(.+?)\s+(?:improve|reduce|prevent|affect)\b/i)?.[1];
  if (intervention) pico.intervention = intervention.trim();

  const comparator = question.match(/\bcompared\s+(?:with|to)\s+(.+?)(?:[?.]|$)/i)?.[1];
  if (comparator) pico.comparator = comparator.trim();

  const outcome = question.match(/\bon\s+(.+?)(?:\s+in\s+|\s+compared\s+|[?.]|$)/i)?.[1];
  if (outcome && intervention) pico.outcomes = [outcome.trim()];

  return Object.keys(pico).length ? pico : undefined;
}

function buildDateConstraints(question: string): EvidenceQueryPlan["constraints"] {
  const constraints: EvidenceQueryPlan["constraints"] = {};
  const range = question.match(/\bbetween\s+(19\d{2}|20\d{2})\s+and\s+(19\d{2}|20\d{2})\b/i);
  const from = question.match(/\b(?:since|after)\s+(19\d{2}|20\d{2})\b/i);
  const to = question.match(/\b(?:before|until)\s+(19\d{2}|20\d{2})\b/i);
  if (range?.[1] && range[2]) {
    constraints.dateFrom = range[1];
    constraints.dateTo = range[2];
  } else {
    if (from?.[1]) constraints.dateFrom = from[1];
    if (to?.[1]) constraints.dateTo = to[1];
  }
  return constraints;
}

/** Builds a conservative, deterministic plan; the original wording is always retained. */
export function buildEvidenceQueryPlan(
  question: string,
  enabledSources: string[] = ["pubmed", "europe_pmc", "trusted_guidance"],
): EvidenceQueryPlan {
  const originalQuestion = question.trim().replace(/\s+/g, " ");
  const questionType = inferQuestionType(originalQuestion);
  const concepts = extractConcepts(originalQuestion);
  const expandedTerms = SYNONYMS.filter(([pattern]) => pattern.test(originalQuestion)).map(
    ([, synonym]) => synonym,
  );
  const expandedQuery = expandedTerms.length
    ? "(" +
      originalQuestion +
      ") OR (" +
      expandedTerms.map((term) => '"' + term + '"').join(" OR ") +
      ")"
    : originalQuestion;

  const queries: EvidenceQueryPlan["queries"] = [];
  for (const source of enabledSources) {
    queries.push({
      source,
      query: originalQuestion,
      purpose: "Preserve and search the user's original wording.",
    });
    if (expandedQuery !== originalQuestion && (source === "pubmed" || source === "europe_pmc")) {
      queries.push({
        source,
        query: expandedQuery,
        purpose: "Improve recall with conservative biomedical synonyms.",
      });
    }
  }

  const pico = extractPico(originalQuestion);
  return {
    id:
      "eia-query-" +
      originalQuestion
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 48),
    originalQuestion,
    questionType,
    concepts,
    ...(pico ? { pico } : {}),
    queries,
    constraints: buildDateConstraints(originalQuestion),
  };
}

import { selectRagChunks, type RagCandidate, type RagRetrievalOptions } from "./pipeline";

export type RagEvalQuery = {
  id: string;
  query: string;
  expectedSourceUrls: string[];
  options?: RagRetrievalOptions;
  candidates: RagCandidate[];
};

export type RagEvalCaseResult = {
  id: string;
  query: string;
  k: number;
  retrievedUrls: string[];
  relevantRetrieved: number;
  expectedCount: number;
  precisionAtK: number;
  recallAtK: number;
  mrr: number;
  duplicateRate: number;
  removedAsDuplicate: number;
  removedByThreshold: number;
  removedByFilter: number;
  removedBySourceCap: number;
  latencyMs: number;
};

export type RagEvalSummary = {
  datasetNote: string;
  queryCount: number;
  avgPrecisionAtK: number;
  avgRecallAtK: number;
  avgMrr: number;
  avgDuplicateRate: number;
  avgLatencyMs: number;
  results: RagEvalCaseResult[];
};

export function evaluateRagCase(testCase: RagEvalQuery): RagEvalCaseResult {
  const k = testCase.options?.topK ?? 5;
  const started = performance.now();
  const selection = selectRagChunks(testCase.candidates, { ...testCase.options, topK: k });
  const latencyMs = Number((performance.now() - started).toFixed(3));

  const retrievedUrls = selection.matches.map((m) => m.source_url);
  const uniqueUrls = [...new Set(retrievedUrls)];
  const expectedSet = new Set(testCase.expectedSourceUrls);

  const relevantRetrieved = uniqueUrls.filter((url) => expectedSet.has(url)).length;
  const precisionAtK =
    retrievedUrls.length === 0 ? 0 : relevantRetrieved / Math.min(k, retrievedUrls.length);
  const recallAtK = expectedSet.size === 0 ? 0 : relevantRetrieved / expectedSet.size;

  let mrr = 0;
  for (let i = 0; i < retrievedUrls.length; i += 1) {
    if (expectedSet.has(retrievedUrls[i]!)) {
      mrr = 1 / (i + 1);
      break;
    }
  }

  const normalizedContents = selection.matches.map((m) =>
    m.content.toLowerCase().replace(/\s+/g, " ").trim(),
  );
  const uniqueContents = new Set(normalizedContents);
  const duplicateRate =
    normalizedContents.length === 0
      ? 0
      : (normalizedContents.length - uniqueContents.size) / normalizedContents.length;

  return {
    id: testCase.id,
    query: testCase.query,
    k,
    retrievedUrls,
    relevantRetrieved,
    expectedCount: expectedSet.size,
    precisionAtK: Number(precisionAtK.toFixed(3)),
    recallAtK: Number(recallAtK.toFixed(3)),
    mrr: Number(mrr.toFixed(3)),
    duplicateRate: Number(duplicateRate.toFixed(3)),
    removedAsDuplicate: selection.removedAsDuplicate,
    removedByThreshold: selection.removedByThreshold,
    removedByFilter: selection.removedByFilter,
    removedBySourceCap: selection.removedBySourceCap,
    latencyMs,
  };
}

export function evaluateRagSuite(cases: RagEvalQuery[]): RagEvalSummary {
  const results = cases.map(evaluateRagCase);
  const avg = (values: number[]) =>
    values.length === 0
      ? 0
      : Number((values.reduce((sum, v) => sum + v, 0) / values.length).toFixed(3));

  return {
    datasetNote:
      "Deterministic synthetic fixture benchmark for verifying RAG filtering, deduplication, and ranking logic. Not a live clinical accuracy score.",
    queryCount: results.length,
    avgPrecisionAtK: avg(results.map((r) => r.precisionAtK)),
    avgRecallAtK: avg(results.map((r) => r.recallAtK)),
    avgMrr: avg(results.map((r) => r.mrr)),
    avgDuplicateRate: avg(results.map((r) => r.duplicateRate)),
    avgLatencyMs: avg(results.map((r) => r.latencyMs)),
    results,
  };
}

export const DEFAULT_RAG_EVAL_FIXTURES: RagEvalQuery[] = [
  {
    id: "RAG-EVAL-01",
    query: "hypertension blood pressure targets randomized trial",
    expectedSourceUrls: ["https://pubmed.ncbi.nlm.nih.gov/26551272/"],
    options: { topK: 3, minSimilarity: 0.5, sourceType: "pubmed" },
    candidates: [
      {
        id: 1,
        document_id: 101,
        chunk_index: 0,
        title: "Intensive versus Standard Blood-Pressure Control (SPRINT)",
        organization: "PubMed",
        source_type: "pubmed",
        source_url: "https://pubmed.ncbi.nlm.nih.gov/26551272/",
        publication_year: "2015",
        study_type: "Randomized Controlled Trial",
        similarity: 0.89,
        content:
          "Targeting a systolic blood pressure of less than 120 mm Hg resulted in lower rates of fatal and nonfatal major cardiovascular events.",
      },
      {
        id: 2,
        document_id: 101,
        chunk_index: 1,
        title: "Intensive versus Standard Blood-Pressure Control (SPRINT)",
        organization: "PubMed",
        source_type: "pubmed",
        source_url: "https://pubmed.ncbi.nlm.nih.gov/26551272/",
        publication_year: "2015",
        study_type: "Randomized Controlled Trial",
        similarity: 0.88,
        content:
          "Targeting a systolic blood pressure of less than 120 mm Hg resulted in lower rates of fatal and nonfatal major cardiovascular events.",
      },
      {
        id: 3,
        document_id: 102,
        chunk_index: 0,
        title: "WHO Hypertension Fact Sheet",
        organization: "World Health Organization",
        source_type: "guidance",
        source_url: "https://www.who.int/news-room/fact-sheets/detail/hypertension",
        similarity: 0.82,
        content: "Hypertension is a major cause of premature death worldwide.",
      },
      {
        id: 4,
        document_id: 103,
        chunk_index: 0,
        title: "Unrelated Dermatology Case Report",
        organization: "PubMed",
        source_type: "pubmed",
        source_url: "https://pubmed.ncbi.nlm.nih.gov/11111111/",
        publication_year: "2019",
        study_type: "Case Report",
        similarity: 0.31,
        content: "A rare cutaneous rash presented without systemic symptoms.",
      },
    ],
  },
  {
    id: "RAG-EVAL-02",
    query: "type 2 diabetes insulin resistance WHO guidance",
    expectedSourceUrls: ["https://www.who.int/news-room/fact-sheets/detail/diabetes"],
    options: { topK: 3, minSimilarity: 0.45, sourceType: "guidance" },
    candidates: [
      {
        id: 5,
        document_id: 201,
        chunk_index: 0,
        title: "Diabetes Fact Sheet",
        organization: "World Health Organization",
        source_type: "guidance",
        source_url: "https://www.who.int/news-room/fact-sheets/detail/diabetes",
        similarity: 0.84,
        content:
          "Type 2 diabetes results from the body's ineffective use of insulin and comprises the majority of diabetes cases worldwide.",
      },
      {
        id: 6,
        document_id: 202,
        chunk_index: 0,
        title: "Insulin Resistance Mechanism Study",
        organization: "PubMed",
        source_type: "pubmed",
        source_url: "https://pubmed.ncbi.nlm.nih.gov/22222222/",
        publication_year: "2023",
        study_type: "Review",
        similarity: 0.91,
        content: "Impaired hepatic and skeletal muscle insulin signaling drives hyperglycemia.",
      },
    ],
  },
  {
    id: "RAG-EVAL-03",
    query: "cardiovascular risk factors published after 2020",
    expectedSourceUrls: ["https://pubmed.ncbi.nlm.nih.gov/33333333/"],
    options: { topK: 2, minSimilarity: 0.5, yearFrom: "2020" },
    candidates: [
      {
        id: 7,
        document_id: 301,
        chunk_index: 0,
        title: "Modern CVD Risk Assessment Cohort",
        organization: "PubMed",
        source_type: "pubmed",
        source_url: "https://pubmed.ncbi.nlm.nih.gov/33333333/",
        publication_year: "2022",
        study_type: "Cohort Study",
        similarity: 0.81,
        content: "Lipids, blood pressure, smoking, and diabetes remain leading risk predictors.",
      },
      {
        id: 8,
        document_id: 302,
        chunk_index: 0,
        title: "Legacy CVD Cohort",
        organization: "PubMed",
        source_type: "pubmed",
        source_url: "https://pubmed.ncbi.nlm.nih.gov/44444444/",
        publication_year: "2008",
        study_type: "Cohort Study",
        similarity: 0.86,
        content: "Historical risk assessment factors in middle-aged adults.",
      },
    ],
  },
];

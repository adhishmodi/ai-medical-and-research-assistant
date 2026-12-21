import { describe, expect, it } from "vitest";
import { DEFAULT_RAG_EVAL_FIXTURES, evaluateRagSuite } from "./eval";
import { buildRagContextBlock, normalizeRagOptions, selectRagChunks } from "./pipeline";

describe("RAG retrieval pipeline", () => {
  it("clamps invalid retrieval options safely", () => {
    const opts = normalizeRagOptions({ topK: 999, minSimilarity: 2.5, maxPerSource: 0 });
    expect(opts.topK).toBe(20);
    expect(opts.minSimilarity).toBe(1);
    expect(opts.maxPerSource).toBe(1);
  });

  it("filters by similarity threshold, metadata, deduplicates, and caps per source", () => {
    const result = selectRagChunks(
      [
        {
          id: 1,
          document_id: 10,
          source_url: "https://pubmed.ncbi.nlm.nih.gov/1/",
          source_type: "pubmed",
          organization: "PubMed",
          title: "Trial A",
          publication_year: "2023",
          study_type: "Randomized Controlled Trial",
          similarity: 0.9,
          content:
            "Sodium reduction lowered systolic blood pressure in older adults significantly.",
        },
        {
          id: 2,
          document_id: 10,
          source_url: "https://pubmed.ncbi.nlm.nih.gov/1/",
          source_type: "pubmed",
          organization: "PubMed",
          title: "Trial A",
          publication_year: "2023",
          study_type: "Randomized Controlled Trial",
          similarity: 0.89,
          content:
            "Sodium reduction lowered systolic blood pressure in older adults significantly.",
        },
        {
          id: 3,
          document_id: 11,
          source_url: "https://pubmed.ncbi.nlm.nih.gov/2/",
          source_type: "pubmed",
          organization: "PubMed",
          title: "Low Score",
          publication_year: "2023",
          similarity: 0.2,
          content: "Unrelated content.",
        },
        {
          id: 4,
          document_id: 12,
          source_url: "https://www.who.int/hypertension",
          source_type: "guidance",
          organization: "WHO",
          title: "WHO Guidance",
          similarity: 0.85,
          content: "Hypertension guidance for primary care screening programs.",
        },
      ],
      { minSimilarity: 0.5, sourceType: "pubmed", topK: 5, maxPerSource: 2 },
    );

    expect(result.matches).toHaveLength(1);
    expect(result.removedByThreshold).toBe(1);
    expect(result.removedByFilter).toBe(1);
    expect(result.removedAsDuplicate).toBe(1);
  });

  it("builds a budgeted citation context block with stable [R#] markers", () => {
    const block = buildRagContextBlock(
      [
        {
          id: 1,
          document_id: 1,
          chunk_index: 0,
          title: "Hypertension Trial",
          organization: "PubMed",
          source_type: "pubmed",
          source_url: "https://pubmed.ncbi.nlm.nih.gov/1/",
          publication_year: "2024",
          similarity: 0.88,
          content: "Short abstract text for testing budget.",
        },
        {
          id: 2,
          document_id: 2,
          chunk_index: 1,
          title: "Very Long Second Chunk",
          organization: "PubMed",
          source_type: "pubmed",
          source_url: "https://pubmed.ncbi.nlm.nih.gov/2/",
          similarity: 0.77,
          content: "A".repeat(400),
        },
      ],
      260,
    );

    expect(block).toContain("[R1] Hypertension Trial");
    expect(block).not.toContain("[R2]");
  });

  it("passes the deterministic RAG evaluation fixture suite with zero duplicates", () => {
    const summary = evaluateRagSuite(DEFAULT_RAG_EVAL_FIXTURES);
    expect(summary.queryCount).toBe(3);
    expect(summary.avgRecallAtK).toBe(1);
    expect(summary.avgPrecisionAtK).toBe(1);
    expect(summary.avgDuplicateRate).toBe(0);
    expect(summary.avgMrr).toBe(1);
  });
});

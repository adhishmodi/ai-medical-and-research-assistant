import { describe, expect, it } from "vitest";
import { buildEvidenceQueryPlan } from "./query-planner";
import { rankEvidenceRecords } from "./ranking";
import type { EvidenceRecord } from "./types";

function record(overrides: Partial<EvidenceRecord> = {}): EvidenceRecord {
  return {
    id: "one",
    source: "pubmed",
    sourceType: "research_article",
    title: "Exercise intervention and blood pressure outcomes in adults",
    abstract: "A clinical study evaluated exercise and changes in blood pressure.",
    identifiers: { pmid: "1" },
    canonicalUrl: "https://pubmed.ncbi.nlm.nih.gov/1/",
    fullTextAccess: "not_checked",
    retrievalQueryId: "test",
    retrievedAt: "2026-12-28T00:00:00.000Z",
    ...overrides,
  };
}

describe("rankEvidenceRecords", () => {
  it("ranks stronger lexical matches ahead of weak matches", () => {
    const plan = buildEvidenceQueryPlan(
      "exercise intervention blood pressure in adults",
      ["pubmed"],
    );
    const ranked = rankEvidenceRecords(
      [
        record({
          id: "weak",
          title: "Nutrition and sleep research",
          abstract: "A study in a different population.",
        }),
        record({ id: "strong" }),
      ],
      plan,
    );
    expect(ranked[0]?.id).toBe("strong");
    expect(ranked[0]?.relevanceSignals.lexical).toBeGreaterThan(
      ranked[1]?.relevanceSignals.lexical ?? 0,
    );
  });

  it("uses semantic similarity when available and records each signal", () => {
    const plan = buildEvidenceQueryPlan("exercise and blood pressure", ["pubmed"]);
    const weak = record({
      id: "weak",
      title: "Unrelated research",
      abstract: "Unrelated text.",
      canonicalUrl: "https://example.org/weak",
    });
    const strong = record({
      id: "strong",
      title: "Also unrelated",
      abstract: "No matching words.",
      canonicalUrl: "https://example.org/strong",
    });
    const ranked = rankEvidenceRecords(
      [weak, strong],
      plan,
      new Map([[strong.canonicalUrl, 0.99]]),
    );
    expect(ranked[0]?.id).toBe("strong");
    expect(ranked[0]?.relevanceSignals.semantic).toBe(0.99);
  });

  it("applies question-type metadata relevance", () => {
    const plan = buildEvidenceQueryPlan(
      "What do current guidelines recommend for screening?",
      ["pubmed"],
    );
    const ranked = rankEvidenceRecords(
      [
        record({ id: "article", sourceType: "research_article" }),
        record({ id: "guideline", sourceType: "clinical_guideline" }),
      ],
      plan,
    );
    expect(ranked[0]?.id).toBe("guideline");
  });

  it("enforces explicit year constraints without guessing missing dates", () => {
    const plan = buildEvidenceQueryPlan("Find evidence between 2018 and 2024", ["pubmed"]);
    const ranked = rankEvidenceRecords(
      [
        record({ id: "old", publicationDate: "2017" }),
        record({ id: "current", publicationDate: "2022" }),
        record({ id: "unknown", publicationDate: "" }),
      ],
      plan,
    );
    expect(ranked.map((item) => item.id)).toEqual(["current"]);
  });
});

import { describe, expect, it, vi } from "vitest";
import { retrieveEvidenceFromAdapters, retrieveEvidenceFromPlan } from "./adapters.server";
import { buildEvidenceQueryPlan } from "./query-planner";
import type { EvidenceRecord } from "./types";

const evidence: EvidenceRecord = {
  id: "pmid:1",
  source: "pubmed",
  sourceType: "research_article",
  title: "Test study",
  identifiers: { pmid: "1" },
  canonicalUrl: "https://pubmed.ncbi.nlm.nih.gov/1/",
  fullTextAccess: "not_checked",
  retrievalQueryId: "test",
  retrievedAt: "2026-12-28T00:00:00.000Z",
};

describe("retrieveEvidenceFromAdapters", () => {
  it("runs adapters independently and keeps successful sources when one fails", async () => {
    const search = vi.fn().mockResolvedValue([evidence]);
    const failed = vi.fn().mockRejectedValue(new Error("offline"));
    const result = await retrieveEvidenceFromAdapters("test query", 5, [
      { id: "working", search },
      { id: "offline", search: failed },
    ]);

    expect(search).toHaveBeenCalledTimes(1);
    expect(failed).toHaveBeenCalledTimes(2);
    expect(result.records).toHaveLength(1);
    expect(result.results.map((item) => item.status)).toEqual(["ok", "unavailable"]);
  });

  it("reports an empty successful source separately from an outage", async () => {
    const result = await retrieveEvidenceFromAdapters("test query", 5, [
      { id: "empty", search: async () => [] },
    ]);
    expect(result.results[0]?.status).toBe("empty");
  });
});

describe("retrieveEvidenceFromPlan", () => {
  it("executes source-specific original and expanded variants", async () => {
    const search = vi.fn(async (query: string) => [{ ...evidence, retrievalQueryId: query }]);
    const plan = buildEvidenceQueryPlan("Research about myocardial infarction", ["pubmed"]);
    const result = await retrieveEvidenceFromPlan(plan, 5, [{ id: "pubmed", search }]);
    expect(search).toHaveBeenCalledTimes(2);
    expect(result.results[0]?.status).toBe("ok");
    expect(result.records).toHaveLength(1);
    expect(result.records[0]?.discoverySources).toEqual(["pubmed"]);
  });

  it("isolates a failed query variant when another variant succeeds", async () => {
    const plan = buildEvidenceQueryPlan("Research about myocardial infarction", ["pubmed"]);
    const firstQuery = plan.queries[0]?.query;
    const search = vi.fn(async (query: string) => {
      if (query === firstQuery) throw new Error("query unavailable after retry");
      return [evidence];
    });
    const result = await retrieveEvidenceFromPlan(plan, 5, [{ id: "pubmed", search }]);
    expect(result.results[0]?.status).toBe("ok");
    expect(result.records).toHaveLength(1);
  });
});

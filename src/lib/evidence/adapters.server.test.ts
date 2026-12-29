import { beforeEach, describe, expect, it, vi } from "vitest";
import { retrieveEvidenceFromAdapters, retrieveEvidenceFromPlan } from "./adapters.server";
import { buildEvidenceQueryPlan } from "./query-planner";
import type { EvidenceRecord } from "./types";
import { resetSourceCircuitBreakers } from "./circuit-breaker.server";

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
  beforeEach(() => resetSourceCircuitBreakers());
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


  it("uses the circuit breaker for the legacy adapter entry point", async () => {
    const search = vi.fn().mockRejectedValue(new Error("offline"));
    const adapter = { id: "legacy-unhealthy", search };
    await retrieveEvidenceFromAdapters("query", 5, [adapter]);
    await retrieveEvidenceFromAdapters("query", 5, [adapter]);

    const skipped = await retrieveEvidenceFromAdapters("query", 5, [adapter]);
    expect(skipped.results[0]?.errorCode).toBe("circuit_open");
    expect(search).toHaveBeenCalledTimes(4);
  });

  it("reports an empty successful source separately from an outage", async () => {
    const result = await retrieveEvidenceFromAdapters("test query", 5, [
      { id: "empty", search: async () => [] },
    ]);
    expect(result.results[0]?.status).toBe("empty");
  });
});

describe("retrieveEvidenceFromPlan", () => {
  beforeEach(() => resetSourceCircuitBreakers());
  it("executes source-specific original and expanded variants", async () => {
    const search = vi.fn(async (query: string) => [{ ...evidence, retrievalQueryId: query }]);
    const plan = buildEvidenceQueryPlan("Research about myocardial infarction", ["pubmed"]);
    const result = await retrieveEvidenceFromPlan(plan, 5, [{ id: "pubmed", search }]);
    expect(search).toHaveBeenCalledTimes(2);
    expect(result.results[0]?.status).toBe("ok");
    expect(result.records).toHaveLength(1);
    expect(result.records[0]?.discoverySources).toEqual(["pubmed"]);
  });


  it("skips a repeatedly failing source while retaining records from healthy sources", async () => {
    const plan = buildEvidenceQueryPlan("Find relevant trial research", ["unhealthy"]);
    const failedSearch = vi.fn().mockRejectedValue(new Error("upstream unavailable"));
    const healthySearch = vi.fn().mockResolvedValue([evidence]);
    const adapters = [
      { id: "unhealthy", search: failedSearch },
      { id: "healthy", search: healthySearch },
    ];

    const first = await retrieveEvidenceFromPlan(plan, 5, [adapters[0]!]);
    const second = await retrieveEvidenceFromPlan(plan, 5, [adapters[0]!]);
    expect(first.results[0]?.errorCode).toBe("source_unavailable");
    expect(second.results[0]?.errorCode).toBe("source_unavailable");

    const third = await retrieveEvidenceFromPlan(plan, 5, adapters);
    expect(third.results[0]).toMatchObject({
      source: "unhealthy",
      status: "unavailable",
      errorCode: "circuit_open",
      latencyMs: 0,
    });
    expect(failedSearch).toHaveBeenCalledTimes(4);
    expect(healthySearch).toHaveBeenCalledTimes(1);
    expect(third.records).toHaveLength(1);
    expect(third.records[0]?.id).toBe("pmid:1");
  });

  it("treats a successful empty response as recovery and closes the circuit", async () => {
    const plan = buildEvidenceQueryPlan("Find evidence", ["recovering"]);
    const failed = { id: "recovering", search: vi.fn().mockRejectedValue(new Error("offline")) };
    await retrieveEvidenceFromPlan(plan, 5, [failed]);

    const empty = await retrieveEvidenceFromPlan(plan, 5, [
      { id: "recovering", search: async () => [] },
    ]);
    expect(empty.results[0]?.status).toBe("empty");

    const afterRecovery = await retrieveEvidenceFromPlan(plan, 5, [failed]);
    expect(afterRecovery.results[0]?.errorCode).toBe("source_unavailable");
    expect(failed.search).toHaveBeenCalledTimes(4);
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

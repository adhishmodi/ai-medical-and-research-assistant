import { describe, expect, it } from "vitest";
import { EVIDENCE_BENCHMARK } from "./benchmark";

describe("Evidence Intelligence benchmark fixtures", () => {
  it("contains 50 uniquely identified synthetic questions", () => {
    expect(EVIDENCE_BENCHMARK).toHaveLength(50);
    expect(new Set(EVIDENCE_BENCHMARK.map((item) => item.id)).size).toBe(50);
  });

  it("covers all planned evidence question categories", () => {
    const categories = new Set(EVIDENCE_BENCHMARK.map((item) => item.category));
    expect(categories.size).toBe(9);
    expect(categories.has("intervention")).toBe(true);
    expect(categories.has("conflicting_evidence")).toBe(true);
    expect(categories.has("sparse_evidence")).toBe(true);
    expect(categories.has("retrieval_edge_case")).toBe(true);
  });

  it("keeps every fixture question and expected source type non-empty", () => {
    for (const item of EVIDENCE_BENCHMARK) {
      expect(item.question.trim().length).toBeGreaterThan(15);
      expect(item.expectedSourceTypes.length).toBeGreaterThan(0);
      expect(item.notes.trim().length).toBeGreaterThan(0);
    }
  });

  it("uses stable EIA identifiers in sequence", () => {
    EVIDENCE_BENCHMARK.forEach((item, index) => {
      expect(item.id).toBe(`EIA-${String(index + 1).padStart(3, "0")}`);
    });
  });
});

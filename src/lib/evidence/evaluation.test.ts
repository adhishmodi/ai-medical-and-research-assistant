import { describe, expect, it } from "vitest";
import { evaluateRanking } from "./evaluation";

describe("evaluateRanking", () => {
  it("does not report metrics without human judgments", () => {
    expect(evaluateRanking(["a", "b"], {})).toBeNull();
  });

  it("calculates precision, recall and nDCG from supplied judgments", () => {
    const metrics = evaluateRanking(["a", "b", "c"], { a: 2, b: 0, c: 1, d: 1 }, 3);
    expect(metrics?.precisionAtK).toBeCloseTo(2 / 3, 4);
    expect(metrics?.recallAtK).toBeCloseTo(2 / 3, 4);
    expect(metrics?.ndcgAtK).toBeGreaterThan(0.7);
    expect(metrics?.judgedRelevant).toBe(3);
  });

  it("returns null when all judged records are irrelevant", () => {
    expect(evaluateRanking(["a"], { a: 0, b: 0 })).toBeNull();
  });
});

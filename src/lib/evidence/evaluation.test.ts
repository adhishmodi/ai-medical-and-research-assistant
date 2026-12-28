import { describe, expect, it } from "vitest";
import { evaluateClaimAudit, evaluateRanking } from "./evaluation";

describe("evaluateRanking", () => {
  it("does not report metrics without human judgments", () => {
    expect(evaluateRanking(["a", "b"], {})).toBeNull();
  });

  it("calculates graded precision, recall and nDCG from supplied judgments", () => {
    const metrics = evaluateRanking(["a", "b", "c"], { a: 2, b: 0, c: 1, d: 1 }, 3);
    expect(metrics?.precisionAtK).toBeCloseTo(2 / 3, 4);
    expect(metrics?.recallAtK).toBeCloseTo(2 / 3, 4);
    expect(metrics?.ndcgAtK).toBeGreaterThan(0.7);
    expect(metrics?.judgedRelevant).toBe(3);
  });

  it("uses the actual result count as the precision denominator for short lists", () => {
    const metrics = evaluateRanking(["a", "b"], { a: 2, b: 0, c: 1 }, 10);
    expect(metrics?.precisionAtK).toBe(0.5);
    expect(metrics?.recallAtK).toBe(0.5);
    expect(metrics?.judgedRetrieved).toBe(2);
  });

  it("deduplicates retrieved IDs so duplicates cannot inflate precision or recall", () => {
    const metrics = evaluateRanking(["a", "a", "b"], { a: 2, b: 0, c: 1 }, 3);
    expect(metrics?.precisionAtK).toBe(0.5);
    expect(metrics?.retrievedRelevant).toBe(1);
  });

  it("returns null rather than treating unjudged retrieved records as irrelevant", () => {
    expect(evaluateRanking(["a", "unknown"], { a: 2, b: 1 }, 2)).toBeNull();
  });

  it("returns null when all judged records are irrelevant or labels are invalid", () => {
    expect(evaluateRanking(["a"], { a: 0, b: 0 })).toBeNull();
    expect(evaluateRanking(["a"], { a: Number.NaN, b: -1 })).toBeNull();
  });
});

describe("evaluateClaimAudit", () => {
  const audit = {
    claims: [
      {
        id: "claim-1",
        verification: "verified" as const,
        evidence: [{ passageIds: ["p1", "p2"] }],
      },
      {
        id: "claim-2",
        verification: "unsupported" as const,
        evidence: [],
      },
      {
        id: "claim-3",
        verification: "partially_supported" as const,
        evidence: [{ passageIds: ["p3"] }],
      },
    ],
  };

  it("does not report results until reviewer judgments match audited claims", () => {
    expect(evaluateClaimAudit(audit, [])).toBeNull();
    expect(
      evaluateClaimAudit(audit, [
        { claimId: "unknown", expectedSupport: "supported", relevantPassageIds: ["p1"] },
      ]),
    ).toBeNull();
  });

  it("calculates support and passage-citation metrics against reviewer labels", () => {
    const result = evaluateClaimAudit(audit, [
      { claimId: "claim-1", expectedSupport: "supported", relevantPassageIds: ["p1"] },
      { claimId: "claim-2", expectedSupport: "unsupported", relevantPassageIds: [] },
      { claimId: "claim-3", expectedSupport: "supported", relevantPassageIds: ["p4"] },
    ]);

    expect(result?.reviewedClaims).toBe(3);
    expect(result?.trueSupported).toBe(2);
    expect(result?.falseSupported).toBe(0);
    expect(result?.missedSupported).toBe(0);
    expect(result?.supportPrecision).toBe(1);
    expect(result?.supportRecall).toBe(1);
    expect(result?.correctCitations).toBe(1);
    expect(result?.actualCitations).toBe(3);
    expect(result?.expectedCitations).toBe(2);
    expect(result?.citationPrecision).toBeCloseTo(1 / 3, 4);
    expect(result?.citationRecall).toBe(0.5);
    expect(result?.unsupportedClaimRate).toBeCloseTo(1 / 3, 4);
  });

  it("ignores duplicate judgment IDs and duplicate passage references", () => {
    const duplicateAudit = {
      claims: [
        {
          id: "claim-1",
          verification: "verified" as const,
          evidence: [{ passageIds: ["p1", "p1"] }],
        },
      ],
    };
    const result = evaluateClaimAudit(duplicateAudit, [
      { claimId: "claim-1", expectedSupport: "supported", relevantPassageIds: ["p1", "p1"] },
      { claimId: "claim-1", expectedSupport: "unsupported", relevantPassageIds: [] },
    ]);
    expect(result?.reviewedClaims).toBe(1);
    expect(result?.actualCitations).toBe(1);
    expect(result?.expectedCitations).toBe(1);
    expect(result?.citationPrecision).toBe(1);
  });
});

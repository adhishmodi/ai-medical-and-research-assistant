export type EvidenceRelevanceJudgments = Readonly<Record<string, number>>;

export type RankingMetrics = {
  precisionAtK: number;
  recallAtK: number;
  ndcgAtK: number;
  judgedRelevant: number;
  retrievedRelevant: number;
  judgedRetrieved: number;
  unjudgedRetrieved: number;
  k: number;
};

export type ClaimSupportJudgment = {
  claimId: string;
  expectedSupport: "supported" | "unsupported";
  /** Passage IDs independently confirmed by reviewers as supporting this claim. */
  relevantPassageIds: string[];
};

export type ClaimAuditEvaluation = {
  method: "human_judgment_comparison";
  reviewedClaims: number;
  trueSupported: number;
  falseSupported: number;
  missedSupported: number;
  supportPrecision: number;
  supportRecall: number;
  supportF1: number;
  correctCitations: number;
  actualCitations: number;
  expectedCitations: number;
  citationPrecision: number;
  citationRecall: number;
  unsupportedClaimRate: number;
};

/**
 * Calculates ranking metrics only when judgments cover every retrieved item
 * in the evaluated top-k pool. Unjudged results are not silently treated as
 * irrelevant. Recall is relative to the judged relevant pool supplied here.
 */
export function evaluateRanking(
  rankedIds: string[],
  judgments: EvidenceRelevanceJudgments,
  k = 10,
): RankingMetrics | null {
  const validJudgments = Object.fromEntries(
    Object.entries(judgments).filter(
      ([id, grade]) => id.trim().length > 0 && Number.isFinite(grade) && grade >= 0,
    ),
  );
  const judgedIds = Object.keys(validJudgments);
  if (!judgedIds.length) return null;

  const limit = Number.isFinite(k) ? Math.max(1, Math.floor(k)) : 10;
  const uniqueRankedIds = [
    ...new Set(rankedIds.filter((id) => typeof id === "string" && id.length > 0)),
  ];
  const top = uniqueRankedIds.slice(0, limit);
  const unjudgedRetrieved = top.filter((id) => !Object.hasOwn(validJudgments, id)).length;
  if (unjudgedRetrieved > 0) return null;

  const relevant = judgedIds.filter((id) => (validJudgments[id] ?? 0) > 0).length;
  if (!relevant) return null;

  const retrievedRelevant = top.filter((id) => (validJudgments[id] ?? 0) > 0).length;
  const precisionAtK = top.length ? retrievedRelevant / top.length : 0;
  const recallAtK = retrievedRelevant / relevant;
  const dcg = top.reduce(
    (sum, id, index) => sum + (2 ** (validJudgments[id] ?? 0) - 1) / Math.log2(index + 2),
    0,
  );
  const ideal = Object.values(validJudgments)
    .sort((a, b) => b - a)
    .slice(0, limit)
    .reduce((sum, grade, index) => sum + (2 ** grade - 1) / Math.log2(index + 2), 0);

  return {
    precisionAtK: Number(precisionAtK.toFixed(4)),
    recallAtK: Number(recallAtK.toFixed(4)),
    ndcgAtK: ideal ? Number((dcg / ideal).toFixed(4)) : 0,
    judgedRelevant: relevant,
    retrievedRelevant,
    judgedRetrieved: top.length,
    unjudgedRetrieved: 0,
    k: limit,
  };
}

/**
 * Compares Phase 4's lexical claim audit with reviewer-labelled claim support
 * and exact passage-level citation judgments. Claim IDs must match.
 * Returns null until at least one supplied judgment matches an audited claim.
 */
export function evaluateClaimAudit(
  audit: {
    claims: Array<{
      id: string;
      verification: "verified" | "partially_supported" | "unsupported" | "conflicting";
      evidence: Array<{ passageIds: string[] }>;
    }>;
  },
  judgments: ClaimSupportJudgment[],
): ClaimAuditEvaluation | null {
  const auditById = new Map(audit.claims.map((claim) => [claim.id, claim]));
  const seen = new Set<string>();
  const reviewed = judgments.filter((judgment) => {
    if (!judgment.claimId || seen.has(judgment.claimId) || !auditById.has(judgment.claimId)) {
      return false;
    }
    seen.add(judgment.claimId);
    return true;
  });
  if (!reviewed.length) return null;

  let trueSupported = 0;
  let falseSupported = 0;
  let missedSupported = 0;
  let correctCitations = 0;
  let actualCitations = 0;
  let expectedCitations = 0;

  for (const judgment of reviewed) {
    const claim = auditById.get(judgment.claimId)!;
    const predictedSupported =
      claim.verification === "verified" || claim.verification === "partially_supported";
    const expectedSupported = judgment.expectedSupport === "supported";

    if (predictedSupported && expectedSupported) trueSupported += 1;
    if (predictedSupported && !expectedSupported) falseSupported += 1;
    if (!predictedSupported && expectedSupported) missedSupported += 1;

    const actual = new Set(claim.evidence.flatMap((item) => item.passageIds));
    const expected = new Set(judgment.relevantPassageIds);
    actualCitations += actual.size;
    expectedCitations += expected.size;
    for (const passageId of actual) {
      if (expected.has(passageId)) correctCitations += 1;
    }
  }

  const supportPrecision =
    trueSupported + falseSupported > 0 ? trueSupported / (trueSupported + falseSupported) : 0;
  const supportRecall =
    trueSupported + missedSupported > 0 ? trueSupported / (trueSupported + missedSupported) : 0;
  const supportF1 =
    supportPrecision + supportRecall > 0
      ? (2 * supportPrecision * supportRecall) / (supportPrecision + supportRecall)
      : 0;
  const auditedClaims = audit.claims.length;
  const unsupportedClaimRate = auditedClaims
    ? audit.claims.filter(
        (claim) => claim.verification === "unsupported" || claim.verification === "conflicting",
      ).length / auditedClaims
    : 0;

  return {
    method: "human_judgment_comparison",
    reviewedClaims: reviewed.length,
    trueSupported,
    falseSupported,
    missedSupported,
    supportPrecision: Number(supportPrecision.toFixed(4)),
    supportRecall: Number(supportRecall.toFixed(4)),
    supportF1: Number(supportF1.toFixed(4)),
    correctCitations,
    actualCitations,
    expectedCitations,
    citationPrecision: Number(
      (actualCitations ? correctCitations / actualCitations : 0).toFixed(4),
    ),
    citationRecall: Number(
      (expectedCitations ? correctCitations / expectedCitations : 0).toFixed(4),
    ),
    unsupportedClaimRate: Number(unsupportedClaimRate.toFixed(4)),
  };
}

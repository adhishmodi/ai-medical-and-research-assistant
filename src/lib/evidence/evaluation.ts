export type EvidenceRelevanceJudgments = Readonly<Record<string, number>>;

export type RankingMetrics = {
  precisionAtK: number;
  recallAtK: number;
  ndcgAtK: number;
  judgedRelevant: number;
  retrievedRelevant: number;
  k: number;
};

/** Returns null until human relevance judgments exist; never fabricates benchmark labels. */
export function evaluateRanking(
  rankedIds: string[],
  judgments: EvidenceRelevanceJudgments,
  k = 10,
): RankingMetrics | null {
  const judgedIds = Object.keys(judgments);
  if (!judgedIds.length) return null;
  const limit = Math.max(1, Math.floor(k));
  const top = rankedIds.slice(0, limit);
  const relevant = judgedIds.filter((id) => (judgments[id] ?? 0) > 0).length;
  if (!relevant) return null;

  const retrievedRelevant = top.filter((id) => (judgments[id] ?? 0) > 0).length;
  const precisionAtK = retrievedRelevant / limit;
  const recallAtK = retrievedRelevant / relevant;
  const dcg = top.reduce(
    (sum, id, index) =>
      sum + (2 ** (judgments[id] ?? 0) - 1) / Math.log2(index + 2),
    0,
  );
  const ideal = Object.values(judgments)
    .sort((a, b) => b - a)
    .slice(0, limit)
    .reduce((sum, grade, index) => sum + (2 ** grade - 1) / Math.log2(index + 2), 0);

  return {
    precisionAtK: Number(precisionAtK.toFixed(4)),
    recallAtK: Number(recallAtK.toFixed(4)),
    ndcgAtK: ideal ? Number((dcg / ideal).toFixed(4)) : 0,
    judgedRelevant: relevant,
    retrievedRelevant,
    k: limit,
  };
}

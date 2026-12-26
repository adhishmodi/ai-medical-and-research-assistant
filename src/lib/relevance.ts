const STOP_WORDS = new Set([
  "a",
  "about",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "between",
  "by",
  "can",
  "could",
  "did",
  "do",
  "does",
  "for",
  "from",
  "general",
  "health",
  "how",
  "in",
  "information",
  "into",
  "is",
  "it",
  "latest",
  "may",
  "medical",
  "of",
  "on",
  "or",
  "our",
  "overview",
  "research",
  "say",
  "should",
  "study",
  "studies",
  "the",
  "their",
  "these",
  "this",
  "to",
  "using",
  "was",
  "what",
  "when",
  "where",
  "which",
  "with",
  "would",
]);

/**
 * A transparent lexical-overlap heuristic, not semantic similarity or clinical relevance.
 * Title matches receive twice the weight of abstract/description-only matches.
 */
export function keywordMatchScore(query: string, title: string, description: string): number {
  const terms = [
    ...new Set(
      query
        .toLowerCase()
        .split(/\W+/)
        .filter((term) => term.length > 2 && !STOP_WORDS.has(term)),
    ),
  ];
  if (terms.length === 0) return 0;

  const normalizedTitle = title.toLowerCase();
  const normalizedDescription = description.toLowerCase();
  const weightedHits = terms.reduce((score, term) => {
    if (normalizedTitle.includes(term)) return score + 2;
    if (normalizedDescription.includes(term)) return score + 1;
    return score;
  }, 0);

  return Math.round((weightedHits / (terms.length * 2)) * 100);
}

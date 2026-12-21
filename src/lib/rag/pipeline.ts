export type RagSourceType = "pubmed" | "guidance";

export type RagCandidate = {
  id: number;
  document_id: number;
  chunk_index?: number;
  content: string;
  similarity: number;
  source_url: string;
  source_type: RagSourceType;
  organization: string;
  title: string;
  publication_year?: string;
  study_type?: string;
};

export type RagRetrievalOptions = {
  topK?: number;
  minSimilarity?: number;
  maxPerSource?: number;
  nearDuplicateThreshold?: number;
  sourceType?: RagSourceType | "all";
  organization?: string;
  yearFrom?: string;
  yearTo?: string;
  studyType?: string;
  maxContextChars?: number;
};

export type NormalizedRagOptions = {
  topK: number;
  minSimilarity: number;
  maxPerSource: number;
  nearDuplicateThreshold: number;
  sourceType: RagSourceType | "all";
  organization?: string;
  yearFrom?: string;
  yearTo?: string;
  studyType?: string;
  maxContextChars: number;
};

export type RagSelectionResult = {
  matches: RagCandidate[];
  removedByThreshold: number;
  removedByFilter: number;
  removedAsDuplicate: number;
  removedBySourceCap: number;
};

const DEFAULT_TOP_K = 8;
const DEFAULT_MIN_SIMILARITY = 0.45;
const DEFAULT_MAX_PER_SOURCE = 2;
const DEFAULT_NEAR_DUPLICATE = 0.85;
const DEFAULT_MAX_CONTEXT_CHARS = 9000;

export function normalizeRagOptions(input: RagRetrievalOptions = {}): NormalizedRagOptions {
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
  const topK = Number.isFinite(input.topK)
    ? Math.round(clamp(input.topK as number, 1, 20))
    : DEFAULT_TOP_K;
  const minSimilarity = Number.isFinite(input.minSimilarity)
    ? clamp(input.minSimilarity as number, 0, 1)
    : DEFAULT_MIN_SIMILARITY;
  const maxPerSource = Number.isFinite(input.maxPerSource)
    ? Math.round(clamp(input.maxPerSource as number, 1, 5))
    : DEFAULT_MAX_PER_SOURCE;
  const nearDuplicateThreshold = Number.isFinite(input.nearDuplicateThreshold)
    ? clamp(input.nearDuplicateThreshold as number, 0.5, 1)
    : DEFAULT_NEAR_DUPLICATE;
  const maxContextChars = Number.isFinite(input.maxContextChars)
    ? Math.round(clamp(input.maxContextChars as number, 1000, 24000))
    : DEFAULT_MAX_CONTEXT_CHARS;

  const yearClean = (value?: string) =>
    value && /^\d{4}$/.test(value.trim()) ? value.trim() : undefined;

  const org = input.organization?.trim();
  const study = input.studyType?.trim();
  const yearFrom = yearClean(input.yearFrom);
  const yearTo = yearClean(input.yearTo);

  return {
    topK,
    minSimilarity,
    maxPerSource,
    nearDuplicateThreshold,
    sourceType:
      input.sourceType === "pubmed" || input.sourceType === "guidance" ? input.sourceType : "all",
    ...(org ? { organization: org } : {}),
    ...(yearFrom ? { yearFrom } : {}),
    ...(yearTo ? { yearTo } : {}),
    ...(study ? { studyType: study } : {}),
    maxContextChars,
  };
}

function normalizeForDedupe(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenSet(text: string): Set<string> {
  return new Set(
    normalizeForDedupe(text)
      .split(" ")
      .filter((token) => token.length > 2),
  );
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of a) {
    if (b.has(token)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function matchesRagMetadata(item: RagCandidate, options: NormalizedRagOptions): boolean {
  if (options.sourceType !== "all" && item.source_type !== options.sourceType) {
    return false;
  }
  if (
    options.organization &&
    !item.organization.toLowerCase().includes(options.organization.toLowerCase())
  ) {
    return false;
  }
  if (options.studyType) {
    const study = (item.study_type ?? "").toLowerCase();
    if (!study.includes(options.studyType.toLowerCase())) return false;
  }
  if (options.yearFrom) {
    const y = item.publication_year ? parseInt(item.publication_year, 10) : NaN;
    if (!Number.isFinite(y) || y < parseInt(options.yearFrom, 10)) return false;
  }
  if (options.yearTo) {
    const y = item.publication_year ? parseInt(item.publication_year, 10) : NaN;
    if (!Number.isFinite(y) || y > parseInt(options.yearTo, 10)) return false;
  }
  return true;
}

/**
 * Pure, deterministic RAG selection pipeline:
 * 1. Sort by similarity descending (never fabricating scores).
 * 2. Enforce minimum similarity threshold.
 * 3. Enforce metadata filters.
 * 4. Remove exact and near-duplicate chunks.
 * 5. Cap chunks per source URL for citation diversity.
 * 6. Limit to topK.
 */
export function selectRagChunks(
  candidates: RagCandidate[],
  rawOptions: RagRetrievalOptions = {},
): RagSelectionResult {
  const options = normalizeRagOptions(rawOptions);
  const sorted = [...candidates].sort((a, b) => b.similarity - a.similarity);

  const selected: RagCandidate[] = [];
  const seenExact = new Set<string>();
  const seenTokens: Set<string>[] = [];
  const countBySource = new Map<string, number>();

  let removedByThreshold = 0;
  let removedByFilter = 0;
  let removedAsDuplicate = 0;
  let removedBySourceCap = 0;

  for (const item of sorted) {
    if (!Number.isFinite(item.similarity) || item.similarity < options.minSimilarity) {
      removedByThreshold += 1;
      continue;
    }

    if (!matchesRagMetadata(item, options)) {
      removedByFilter += 1;
      continue;
    }

    const normalized = normalizeForDedupe(item.content);
    if (!normalized) {
      removedAsDuplicate += 1;
      continue;
    }

    if (seenExact.has(normalized)) {
      removedAsDuplicate += 1;
      continue;
    }

    const tokens = tokenSet(item.content);
    const isNearDuplicate = seenTokens.some(
      (prev) => jaccardSimilarity(prev, tokens) >= options.nearDuplicateThreshold,
    );
    if (isNearDuplicate) {
      removedAsDuplicate += 1;
      continue;
    }

    const sourceCount = countBySource.get(item.source_url) ?? 0;
    if (sourceCount >= options.maxPerSource) {
      removedBySourceCap += 1;
      continue;
    }

    seenExact.add(normalized);
    seenTokens.push(tokens);
    countBySource.set(item.source_url, sourceCount + 1);
    selected.push(item);

    if (selected.length >= options.topK) break;
  }

  return {
    matches: selected,
    removedByThreshold,
    removedByFilter,
    removedAsDuplicate,
    removedBySourceCap,
  };
}

/**
 * Formats selected RAG chunks with stable citation identifiers and respects
 * a strict context character budget so downstream prompts stay grounded.
 */
export function buildRagContextBlock(matches: RagCandidate[], maxChars = 9000): string {
  if (matches.length === 0) return "";

  const parts: string[] = [];
  let used = 0;

  for (let i = 0; i < matches.length; i += 1) {
    const match = matches[i]!;
    const citeId = `R${i + 1}`;
    const meta = [
      `[${citeId}] ${match.title}`,
      `Organization: ${match.organization}`,
      `Type: ${match.source_type}`,
      match.publication_year ? `Year: ${match.publication_year}` : "",
      match.study_type ? `Study type: ${match.study_type}` : "",
      `Similarity: ${match.similarity.toFixed(3)}`,
      match.chunk_index !== undefined ? `Chunk: ${match.chunk_index}` : "",
      `Source: ${match.source_url}`,
      `Content: ${match.content}`,
    ]
      .filter(Boolean)
      .join("\n");

    const addition = (parts.length > 0 ? "\n\n" : "") + meta;
    if (parts.length > 0 && used + addition.length > maxChars) break;
    parts.push(meta);
    used += addition.length;
  }

  return `\n\nSEMANTIC RAG MATCHES (${parts.length}):\n${parts.join("\n\n")}`;
}

import type { EvidenceRecord } from "./types";

/** Deduplicate overlapping databases without merging distinct trial records. */
export function deduplicateEvidence(records: EvidenceRecord[]): EvidenceRecord[] {
  const seen = new Set<string>();
  const result: EvidenceRecord[] = [];

  for (const record of records) {
    const keys = [
      record.identifiers.pmid ? `pmid:${record.identifiers.pmid}` : "",
      record.identifiers.pmcid ? `pmcid:${record.identifiers.pmcid.toUpperCase()}` : "",
      record.identifiers.doi ? `doi:${record.identifiers.doi.toLowerCase().replace(/^https?:\\/\\/(dx\\.)?doi\\.org\\//, "")}` : "",
      record.canonicalUrl ? `url:${record.canonicalUrl.replace(/\\/$/, "").toLowerCase()}` : "",
    ].filter(Boolean);
    if (keys.some((key) => seen.has(key))) continue;
    keys.forEach((key) => seen.add(key));
    result.push(record);
  }
  return result;
}

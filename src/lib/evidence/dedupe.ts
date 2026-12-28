import type { EvidenceRecord } from "./types";

/** Deduplicate overlapping databases while preserving identifiers and provenance. */
export function deduplicateEvidence(records: EvidenceRecord[]): EvidenceRecord[] {
  const result: EvidenceRecord[] = [];
  const indexByKey = new Map<string, number>();

  for (const record of records) {
    const normalizedTitle = record.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    const keys = [
      record.identifiers.pmid ? "pmid:" + record.identifiers.pmid : "",
      record.identifiers.pmcid ? "pmcid:" + record.identifiers.pmcid.toUpperCase() : "",
      record.identifiers.doi
        ? "doi:" +
          record.identifiers.doi
            .toLowerCase()
            .replace(/^https?:\/\/(dx\.)?doi\.org\//, "")
        : "",
      record.canonicalUrl
        ? "url:" + record.canonicalUrl.replace(/\/$/, "").toLowerCase()
        : "",
      normalizedTitle && record.publicationDate
        ? "title-year:" + normalizedTitle + ":" + record.publicationDate.slice(0, 4)
        : "",
    ].filter(Boolean);

    const existingIndex = keys
      .map((key) => indexByKey.get(key))
      .find((value) => value !== undefined);
    if (existingIndex !== undefined) {
      const existing = result[existingIndex]!;
      result[existingIndex] = {
        ...existing,
        discoverySources: [
          ...new Set([
            ...(existing.discoverySources ?? [existing.source]),
            ...(record.discoverySources ?? [record.source]),
          ]),
        ],
        identifiers: { ...existing.identifiers, ...record.identifiers },
        ...(existing.abstract || !record.abstract ? {} : { abstract: record.abstract }),
        ...(existing.fullTextUrl || !record.fullTextUrl ? {} : { fullTextUrl: record.fullTextUrl }),
        ...(existing.license || !record.license ? {} : { license: record.license }),
        ...(existing.fullTextAccess === "open" || record.fullTextAccess !== "open"
          ? {}
          : { fullTextAccess: "open" as const }),
      };
      keys.forEach((key) => indexByKey.set(key, existingIndex));
      continue;
    }

    const index = result.push(record) - 1;
    keys.forEach((key) => indexByKey.set(key, index));
  }
  return result;
}

import { describe, expect, it } from "vitest";
import { deduplicateEvidence } from "./dedupe";
import type { EvidenceRecord } from "./types";

function record(overrides: Partial<EvidenceRecord> = {}): EvidenceRecord {
  return {
    id: "pmid:123",
    source: "pubmed",
    sourceType: "research_article",
    title: "Example study",
    identifiers: { pmid: "123" },
    canonicalUrl: "https://pubmed.ncbi.nlm.nih.gov/123/",
    fullTextAccess: "not_checked",
    retrievalQueryId: "test",
    retrievedAt: "2026-12-28T00:00:00.000Z",
    ...overrides,
  };
}

describe("deduplicateEvidence", () => {
  it("deduplicates records by PMID, PMCID, DOI and canonical URL", () => {
    const first = record();
    const duplicate = record({
      id: "europepmc:123",
      source: "europe_pmc",
      identifiers: { pmid: "123", pmcid: "PMC123", doi: "10.1000/example" },
      canonicalUrl: "https://europepmc.org/article/MED/123",
    });
    expect(deduplicateEvidence([first, duplicate])).toHaveLength(1);
  });

  it("retains permitted PMC metadata when merging an overlapping record", () => {
    const merged = deduplicateEvidence([
      record(),
      record({
        source: "europe_pmc",
        identifiers: { pmid: "123", pmcid: "PMC123" },
        fullTextAccess: "open",
        fullTextUrl: "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC123/fullTextXML",
        license: "CC BY 4.0",
      }),
    ]);
    expect(merged).toHaveLength(1);
    expect(merged[0]?.identifiers.pmcid).toBe("PMC123");
    expect(merged[0]?.discoverySources).toEqual(["pubmed", "europe_pmc"]);
    expect(merged[0]?.fullTextAccess).toBe("open");
    expect(merged[0]?.license).toBe("CC BY 4.0");
  });

  it("does not merge distinct records without a shared identifier or URL", () => {
    expect(
      deduplicateEvidence([
        record(),
        record({
          id: "pmid:456",
          identifiers: { pmid: "456" },
          canonicalUrl: "https://pubmed.ncbi.nlm.nih.gov/456/",
        }),
      ]),
    ).toHaveLength(2);
  });
});

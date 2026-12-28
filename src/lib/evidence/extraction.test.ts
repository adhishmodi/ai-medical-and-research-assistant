import { describe, expect, it } from "vitest";
import { extractStudyEvidence } from "./extraction";
import type { EvidenceRecord } from "./types";

function record(overrides: Partial<EvidenceRecord> = {}): EvidenceRecord {
  return {
    id: "pmid:100",
    source: "pubmed",
    sourceType: "research_article",
    title: "Synthetic clinical study",
    abstract:
      "We enrolled 240 adults with hypertension. Participants were randomized to receive intervention A or placebo. The primary outcome was change in systolic blood pressure, which decreased in the intervention group. Median follow-up was 12 months. Limitations include a single-center design and short follow-up.",
    identifiers: { pmid: "100" },
    canonicalUrl: "https://pubmed.ncbi.nlm.nih.gov/100/",
    fullTextAccess: "not_checked",
    studyType: "Randomized controlled trial",
    retrievalQueryId: "test",
    retrievedAt: "2026-12-28T00:00:00.000Z",
    ...overrides,
  };
}

describe("extractStudyEvidence", () => {
  it("extracts explicit study details and links outcomes to exact passages", () => {
    const extracted = extractStudyEvidence(record());
    expect(extracted.extractionBasis).toBe("abstract");
    expect(extracted.sampleSize).toBe(240);
    expect(extracted.population).toContain("Participants");
    expect(extracted.intervention).toContain("randomized");
    expect(extracted.comparator).toContain("placebo");
    expect(extracted.followUp).toContain("12 months");
    expect(extracted.outcomes).toHaveLength(1);
    expect(extracted.outcomes[0]?.effectDirection).toBe("decrease");
    expect(extracted.passages.map((passage) => passage.id)).toContain(
      extracted.outcomes[0]?.passageIds[0],
    );
    expect(extracted.passages.every((passage) => passage.contentHash.length === 64)).toBe(true);
    expect(extracted.extractionStatus).toBe("complete");
  });

  it("leaves absent fields unknown rather than inventing them", () => {
    const extracted = extractStudyEvidence(
      record({ abstract: "This short report describes a clinical topic." }),
    );
    expect(extracted.sampleSize).toBeUndefined();
    expect(extracted.population).toBeUndefined();
    expect(extracted.intervention).toBeUndefined();
    expect(extracted.comparator).toBeUndefined();
    expect(extracted.outcomes).toEqual([]);
    expect(extracted.extractionStatus).toBe("partial");
  });

  it("marks empty abstracts insufficient and distinguishes registry extraction", () => {
    const emptyRecord = record();
    delete emptyRecord.abstract;
    const empty = extractStudyEvidence(emptyRecord);
    expect(empty.extractionStatus).toBe("insufficient");
    expect(empty.passages).toEqual([]);

    const registry = extractStudyEvidence(
      record({ sourceType: "clinical_trial_registry", abstract: "A registry record." }),
    );
    expect(registry.extractionBasis).toBe("registry");
  });

  it("creates deterministic passage IDs and source offsets", () => {
    const first = extractStudyEvidence(record());
    const second = extractStudyEvidence(record());
    expect(first.passages).toEqual(second.passages);
    expect(first.passages[0]?.charStart).toBe(0);
    expect(first.passages[0]?.charEnd).toBe(first.passages[0]?.text.length);
  });
});

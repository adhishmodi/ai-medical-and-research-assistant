import { describe, expect, it } from "vitest";
import type { AssistantAnswer } from "@/data/mockResponses";
import type { EvidenceRecord } from "./types";
import { buildEvidencePacket, verifyAnswerClaims } from "./claims";

const record: EvidenceRecord = {
  id: "pmid:12345",
  source: "pubmed",
  sourceType: "research_article",
  title: "Randomized hypertension trial",
  organization: "Synthetic Journal",
  abstract:
    "The randomized trial enrolled 240 adults with hypertension. The primary outcome was systolic blood pressure reduction at 12 months. The intervention reduced systolic blood pressure compared with usual care.",
  publicationDate: "2024",
  identifiers: { pmid: "12345" },
  canonicalUrl: "https://pubmed.ncbi.nlm.nih.gov/12345/",
  fullTextAccess: "not_checked",
  studyType: "Randomized Controlled Trial",
  retrievalQueryId: "query-1",
  retrievedAt: "2026-12-28T00:00:00.000Z",
};

const answer: AssistantAnswer = {
  topic: "Hypertension",
  summary: "The trial enrolled 240 adults with hypertension.",
  keyInformation: [
    "The intervention reduced systolic blood pressure compared with usual care.",
    "The trial proves that this treatment prevents all cardiovascular events.",
  ],
  considerations: [],
  whenToSeekCare: [],
  sources: [],
};

describe("claim-level evidence verification", () => {
  it("links directly supported claims to exact source passages", () => {
    const audit = verifyAnswerClaims(answer, [record]);
    expect(audit.totalClaims).toBe(3);
    expect(audit.verifiedClaims).toBe(2);
    expect(audit.unsupportedClaims).toBe(1);
    expect(audit.claims[0]?.evidence[0]).toMatchObject({
      evidenceId: "pmid:12345",
      sourceUrl: record.canonicalUrl,
      support: "direct",
    });
    expect(audit.claims[0]?.evidence[0]?.passageIds.length).toBe(1);
  });

  it("does not mark a claim verified when the retrieved passage does not support it", () => {
    const unsupported: AssistantAnswer = {
      ...answer,
      summary: "The intervention cures every cause of hypertension.",
      keyInformation: [],
    };
    const audit = verifyAnswerClaims(unsupported, [record]);
    expect(audit.unsupportedClaims).toBe(1);
    expect(audit.claims[0]?.verification).toBe("unsupported");
    expect(audit.claims[0]?.evidence).toEqual([]);
  });

  it("keeps evidence packets bounded and includes source and passage identifiers", () => {
    const packet = buildEvidencePacket([record], [], 1200);
    expect(packet).toContain("[EVIDENCE_ID: pmid:12345]");
    expect(packet).toContain("[PASSAGE_ID:");
    expect(packet.length).toBeLessThanOrEqual(1200);
  });

  it("returns an explicit unsupported audit when there is no retrieved evidence", () => {
    const audit = verifyAnswerClaims(answer, []);
    expect(audit.unsupportedClaims).toBe(3);
    expect(audit.claims.every((claim) => claim.evidence.length === 0)).toBe(true);
  });
});

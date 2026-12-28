import { describe, expect, it } from "vitest";
import { compareStudyEvidence } from "./comparison";
import type { ExtractedStudyEvidence } from "./types";

function study(
  evidenceId: string,
  direction?: "increase" | "decrease" | "unclear",
): ExtractedStudyEvidence {
  return {
    evidenceId,
    extractionBasis: "abstract",
    studyDesign: "Clinical study",
    outcomes: direction
      ? [
          {
            name: "change in systolic blood pressure",
            resultText: "The reported outcome result.",
            effectDirection: direction,
            passageIds: [`${evidenceId}:p1`],
          },
        ]
      : [],
    limitations: [],
    passages: [],
    extractionStatus: "partial",
  };
}

describe("compareStudyEvidence", () => {
  it("preserves missing study fields as null in comparison rows", () => {
    const result = compareStudyEvidence([study("pmid:1")]);
    expect(result.rows[0]).toMatchObject({
      population: null,
      sampleSize: null,
      intervention: null,
      comparator: null,
      followUp: null,
    });
  });

  it("flags explicit opposing outcome directions without calling them proof of contradiction", () => {
    const result = compareStudyEvidence([study("pmid:1", "increase"), study("pmid:2", "decrease")]);
    expect(result.directionalDisagreements).toEqual([
      {
        outcomeName: "change in systolic blood pressure",
        evidenceIds: ["pmid:1", "pmid:2"],
        directions: ["increase", "decrease"],
        kind: "directional_disagreement",
      },
    ]);
  });

  it("does not flag outcomes with matching or unclear directions", () => {
    const result = compareStudyEvidence([study("pmid:1", "increase"), study("pmid:2", "unclear")]);
    expect(result.directionalDisagreements).toEqual([]);
  });
});

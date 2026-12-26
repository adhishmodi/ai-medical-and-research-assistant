import { describe, expect, it } from "vitest";
import { keywordMatchScore } from "./relevance";

describe("keywordMatchScore", () => {
  it("weights title matches more strongly than description-only matches", () => {
    const titleMatch = keywordMatchScore(
      "type 2 diabetes treatment",
      "Type 2 diabetes",
      "Treatment options.",
    );
    const descriptionMatch = keywordMatchScore(
      "type 2 diabetes treatment",
      "Diabetes overview",
      "Type 2 diabetes treatment options.",
    );
    expect(titleMatch).toBeGreaterThan(descriptionMatch);
  });

  it("ignores generic query words and unrelated topic matches", () => {
    expect(
      keywordMatchScore(
        "What is the latest medical research?",
        "Medical research overview",
        "General health information.",
      ),
    ).toBe(0);
    expect(
      keywordMatchScore(
        "type 2 diabetes",
        "Chronic obstructive pulmonary disease",
        "Respiratory disease information.",
      ),
    ).toBe(0);
  });

  it("returns zero for queries without meaningful terms", () => {
    expect(keywordMatchScore("what is it", "Any title", "Any description")).toBe(0);
  });
});

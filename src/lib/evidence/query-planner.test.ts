import { describe, expect, it } from "vitest";
import { buildEvidenceQueryPlan } from "./query-planner";

describe("buildEvidenceQueryPlan", () => {
  it("classifies common evidence question types", () => {
    expect(buildEvidenceQueryPlan("What clinical trials are recruiting?").questionType).toBe(
      "trial_status",
    );
    expect(buildEvidenceQueryPlan("What do current guidelines recommend?").questionType).toBe(
      "guideline",
    );
    expect(buildEvidenceQueryPlan("What are the side effects of metformin?").questionType).toBe(
      "medication_information",
    );
    expect(buildEvidenceQueryPlan("What is the prevalence of asthma?").questionType).toBe(
      "prevalence",
    );
  });

  it("keeps the original query and adds a synonym variant for literature sources", () => {
    const plan = buildEvidenceQueryPlan("What research exists on myocardial infarction?");
    expect(plan.queries.find((item) => item.source === "pubmed")?.query).toBe(
      plan.originalQuestion,
    );
    expect(
      plan.queries.some((item) => item.source === "pubmed" && item.query.includes("heart attack")),
    ).toBe(true);
    expect(
      plan.queries.some(
        (item) => item.source === "europe_pmc" && item.query.includes("heart attack"),
      ),
    ).toBe(true);
    expect(plan.queries.filter((item) => item.source === "trusted_guidance")).toHaveLength(1);
  });

  it("extracts explicit PICO fragments without forcing missing fields", () => {
    const plan = buildEvidenceQueryPlan(
      "What is the effect of exercise on blood pressure in adults compared with usual care?",
    );
    expect(plan.pico?.intervention).toBe("exercise");
    expect(plan.pico?.comparator).toBe("usual care");
    expect(plan.pico?.population).toBe("adults");
    expect(plan.pico?.outcomes).toEqual(["blood pressure"]);
  });

  it("preserves explicit year constraints", () => {
    const plan = buildEvidenceQueryPlan("Find systematic reviews between 2018 and 2024");
    expect(plan.constraints).toEqual({ dateFrom: "2018", dateTo: "2024" });
  });

  it("does not create queries for disabled sources", () => {
    const plan = buildEvidenceQueryPlan("Research about asthma", ["pubmed"]);
    expect(plan.queries.every((item) => item.source === "pubmed")).toBe(true);
  });
});

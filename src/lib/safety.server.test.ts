import { describe, expect, it } from "vitest";
import { buildUrgentSafetyAnswer, applyMedicationGuardrail } from "./safety.server";

describe("medical safety guardrails", () => {
  it("provides deterministic emergency direction without a diagnosis", () => {
    const answer = buildUrgentSafetyAnswer("I have severe chest pain");

    expect(answer.summary).toContain("contact local emergency services");
    expect(answer.summary).toContain("cannot assess an emergency");
    expect(answer.whenToSeekCare?.[0]).toContain("Seek emergency help immediately");
    expect(answer.sources).toEqual([]);
  });

  it("adds medication boundaries to an answer and is idempotent", () => {
    const base = {
      topic: "Medication information",
      summary: "General educational information.",
      keyInformation: [],
      considerations: [],
      whenToSeekCare: [],
      sources: [],
    };

    const guarded = applyMedicationGuardrail(base);
    const guardedAgain = applyMedicationGuardrail(guarded);

    expect(guarded.considerations).toContain(
      "Do not start, stop, skip, or change the dose of a prescription medicine based on this information. Confirm medication decisions with the prescribing clinician or a pharmacist.",
    );
    expect(guarded.whenToSeekCare).toHaveLength(1);
    expect(guardedAgain.considerations).toEqual(guarded.considerations);
    expect(guardedAgain.whenToSeekCare).toEqual(guarded.whenToSeekCare);
  });
});

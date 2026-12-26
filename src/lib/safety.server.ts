import type { AssistantAnswer } from "@/data/mockResponses";

const MEDICATION_GUARDRAIL =
  "Do not start, stop, skip, or change the dose of a prescription medicine based on this information. Confirm medication decisions with the prescribing clinician or a pharmacist.";

const MEDICATION_URGENT_GUIDANCE =
  "For a suspected overdose, severe allergic reaction, or serious/worsening reaction, contact local emergency services or an appropriate poison information service immediately.";

export function applyMedicationGuardrail(answer: AssistantAnswer): AssistantAnswer {
  return {
    ...answer,
    considerations: answer.considerations.includes(MEDICATION_GUARDRAIL)
      ? answer.considerations
      : [...answer.considerations, MEDICATION_GUARDRAIL],
    whenToSeekCare: [
      ...(answer.whenToSeekCare ?? []),
      ...(answer.whenToSeekCare?.includes(MEDICATION_URGENT_GUIDANCE)
        ? []
        : [MEDICATION_URGENT_GUIDANCE]),
    ],
  };
}

export function buildUrgentSafetyAnswer(question: string): AssistantAnswer {
  return {
    topic: "Urgent safety guidance",
    summary:
      "If this describes a situation happening now and someone may be in immediate danger, contact local emergency services or go to the nearest emergency department now. Do not wait for an online answer. This assistant cannot assess an emergency or determine its cause.",
    keyInformation: [
      "Prioritize immediate in-person medical help over searching for information online.",
      "If it is safe to do so, follow instructions from emergency dispatchers and do not leave the person alone.",
      "Share the person's symptoms, relevant medical history, and medicines with emergency responders.",
    ],
    considerations: [
      "The information provided here is general safety guidance only and is not a diagnosis, triage assessment, or substitute for emergency care.",
      `Your question was: "${question}"`,
    ],
    whenToSeekCare: [
      "Seek emergency help immediately for possible life-threatening symptoms, severe or rapidly worsening symptoms, loss of consciousness, difficulty breathing, severe chest pain, uncontrolled bleeding, seizure, or suspected overdose.",
    ],
    sources: [],
  };
}

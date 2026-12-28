import type { ExtractedStudyEvidence } from "./types";

export type StudyComparisonRow = {
  evidenceId: string;
  extractionBasis: ExtractedStudyEvidence["extractionBasis"];
  studyDesign: string | null;
  population: string | null;
  sampleSize: number | null;
  intervention: string | null;
  comparator: string | null;
  outcomes: string[];
  followUp: string | null;
  limitations: string[];
  extractionStatus: ExtractedStudyEvidence["extractionStatus"];
};

export type EvidenceDirectionalDisagreement = {
  outcomeName: string;
  evidenceIds: string[];
  directions: Array<"increase" | "decrease">;
  kind: "directional_disagreement";
};

export type StudyComparison = {
  rows: StudyComparisonRow[];
  directionalDisagreements: EvidenceDirectionalDisagreement[];
};

function normalizeOutcomeName(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * Produces a side-by-side, null-preserving comparison. Directional disagreements
 * are surfaced only when matching normalized outcome names have explicit opposing
 * direction terms in their linked source passages; this is not a clinical verdict.
 */
export function compareStudyEvidence(studies: ExtractedStudyEvidence[]): StudyComparison {
  const rows = studies.map((study) => ({
    evidenceId: study.evidenceId,
    extractionBasis: study.extractionBasis,
    studyDesign: study.studyDesign ?? null,
    population: study.population ?? null,
    sampleSize: study.sampleSize ?? null,
    intervention: study.intervention ?? null,
    comparator: study.comparator ?? null,
    outcomes: study.outcomes.map((outcome) => outcome.name),
    followUp: study.followUp ?? null,
    limitations: study.limitations,
    extractionStatus: study.extractionStatus,
  }));

  const grouped = new Map<
    string,
    Array<{ evidenceId: string; direction: "increase" | "decrease" }>
  >();
  for (const study of studies) {
    for (const outcome of study.outcomes) {
      if (outcome.effectDirection !== "increase" && outcome.effectDirection !== "decrease") {
        continue;
      }
      const key = normalizeOutcomeName(outcome.name);
      if (!key) continue;
      const entries = grouped.get(key) ?? [];
      entries.push({ evidenceId: study.evidenceId, direction: outcome.effectDirection });
      grouped.set(key, entries);
    }
  }

  const directionalDisagreements: EvidenceDirectionalDisagreement[] = [];
  for (const [outcomeName, entries] of grouped) {
    const directions = [...new Set(entries.map((entry) => entry.direction))];
    if (directions.length < 2) continue;
    directionalDisagreements.push({
      outcomeName,
      evidenceIds: [...new Set(entries.map((entry) => entry.evidenceId))],
      directions,
      kind: "directional_disagreement",
    });
  }

  return { rows, directionalDisagreements };
}

import { createHash } from "node:crypto";
import type {
  EvidenceExtractionBasis,
  EvidencePassage,
  EvidenceRecord,
  ExtractedOutcome,
  ExtractedStudyEvidence,
} from "./types";

const MAX_SOURCE_CHARS = 60_000;
const MAX_PASSAGES = 80;

function sha256(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function sourceBasis(record: EvidenceRecord): EvidenceExtractionBasis {
  if (record.sourceType === "clinical_trial_registry") return "registry";
  if (record.sourceType === "clinical_guideline" || record.sourceType === "patient_guidance") {
    return "guideline";
  }
  return "abstract";
}

function splitIntoPassages(evidenceId: string, sourceText: string): EvidencePassage[] {
  const bounded = sourceText.slice(0, MAX_SOURCE_CHARS);
  const passages: EvidencePassage[] = [];
  const sentencePattern = /[^.!?]+(?:[.!?]+|$)/g;
  for (const match of bounded.matchAll(sentencePattern)) {
    const raw = match[0] ?? "";
    const leadingWhitespace = raw.length - raw.trimStart().length;
    const text = raw.trim();
    if (!text) continue;
    const charStart = (match.index ?? 0) + leadingWhitespace;
    const charEnd = charStart + text.length;
    const contentHash = sha256(text);
    passages.push({
      id: `${evidenceId}:passage:${contentHash.slice(0, 16)}`,
      evidenceId,
      text,
      charStart,
      charEnd,
      contentHash,
    });
    if (passages.length >= MAX_PASSAGES) break;
  }
  return passages;
}

function passageFor(passages: EvidencePassage[], pattern: RegExp): EvidencePassage | undefined {
  return passages.find((passage) => pattern.test(passage.text));
}

function extractSampleSize(text: string): number | undefined {
  const explicit = text.match(/\b(?:n|sample\s+size)\s*[:=]\s*(\d[\d,]*)\b/i);
  const enrolled = text.match(
    /\b(?:enrolled|recruited|included|randomi[sz]ed)\s+(\d[\d,]*)\s+(?:participants|patients|adults|children|people|individuals)\b/i,
  );
  const raw = explicit?.[1] ?? enrolled?.[1];
  if (!raw) return undefined;
  const value = Number(raw.replace(/,/g, ""));
  return Number.isSafeInteger(value) && value > 0 ? value : undefined;
}

function extractPopulation(passages: EvidencePassage[]): string | undefined {
  return (
    passageFor(
      passages,
      /\b(?:participants|patients|individuals|population)\b/i,
    )?.text ??
    passageFor(passages, /\b(?:adults|children)\b/i)?.text
  );
}

function extractIntervention(passages: EvidencePassage[]): string | undefined {
  return passageFor(
    passages,
    /\b(?:intervention|received|assigned to|treated with|treatment group|randomi[sz]ed to)\b/i,
  )?.text;
}

function extractComparator(passages: EvidencePassage[]): string | undefined {
  return passageFor(
    passages,
    /\b(?:placebo|usual care|control group|compared with|versus|vs\.?)\b/i,
  )?.text;
}

function extractFollowUp(passages: EvidencePassage[]): string | undefined {
  return passageFor(
    passages,
    /\b(?:follow[- ]up|followed for|median follow|months of follow|years of follow)\b/i,
  )?.text;
}

function extractLimitations(passages: EvidencePassage[]): string[] {
  return passages
    .filter((passage) =>
      /\b(?:limitation|limited by|small sample|single[- ]cent(?:er|re)|confound|bias|loss to follow[- ]up|short follow[- ]up|generalizability)\b/i.test(
        passage.text,
      ),
    )
    .map((passage) => passage.text)
    .slice(0, 8);
}

function inferDirection(text: string): NonNullable<ExtractedOutcome["effectDirection"]> {
  const increase = /\b(?:increased|increase|higher|elevated|greater)\b/i.test(text);
  const decrease = /\b(?:decreased|decrease|reduced|reduction|lower|less)\b/i.test(text);
  if (increase && decrease) return "mixed";
  if (increase) return "increase";
  if (decrease) return "decrease";
  if (
    /\b(?:no significant difference|no difference|unchanged|similar between groups)\b/i.test(
      text,
    )
  ) {
    return "no_change";
  }
  return "unclear";
}

function extractOutcomes(passages: EvidencePassage[]): ExtractedOutcome[] {
  const candidates = passages.filter((passage) =>
    /\b(?:primary outcome|secondary outcome|primary endpoint|secondary endpoint|outcome was|outcomes included|endpoint was|endpoints included|outcome measure)\b/i.test(
      passage.text,
    ),
  );
  return candidates.slice(0, 8).map((passage) => {
    const named = passage.text.match(
      /\b(?:primary|secondary)\s+(?:outcome|endpoint)\s+(?:was|were|included|:)?\s*([^,.;]+)/i,
    );
    const name = named?.[1]?.trim() || "Reported outcome";
    return {
      name,
      resultText: passage.text,
      effectDirection: inferDirection(passage.text),
      passageIds: [passage.id],
    };
  });
}

/**
 * Conservative, source-grounded extraction. Values are copied from source passages;
 * fields are omitted when the source does not state them explicitly.
 */
export function extractStudyEvidence(record: EvidenceRecord): ExtractedStudyEvidence {
  const sourceText = (record.abstract ?? "").trim();
  const passages = splitIntoPassages(record.id, sourceText);
  const outcomes = extractOutcomes(passages);
  const sampleSize = extractSampleSize(sourceText);
  const population = extractPopulation(passages);
  const intervention = extractIntervention(passages);
  const comparator = extractComparator(passages);
  const followUp = extractFollowUp(passages);
  const limitations = extractLimitations(passages);
  const hasStudyDetails = Boolean(
    record.studyType || sampleSize || population || intervention || comparator || outcomes.length,
  );

  return {
    evidenceId: record.id,
    extractionBasis: sourceBasis(record),
    ...(population ? { population } : {}),
    ...(sampleSize ? { sampleSize } : {}),
    ...(intervention ? { intervention } : {}),
    ...(comparator ? { comparator } : {}),
    ...(followUp ? { followUp } : {}),
    ...(record.studyType ? { studyDesign: record.studyType } : {}),
    outcomes,
    limitations,
    passages,
    extractionStatus: !sourceText
      ? "insufficient"
      : !hasStudyDetails
        ? "insufficient"
        : outcomes.length
          ? "complete"
          : "partial",
  };
}

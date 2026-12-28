import type { ExtractedStudyEvidence } from "@/lib/evidence/types";

type EvidenceStudyTableProps = {
  studies: ExtractedStudyEvidence[];
  titlesByEvidenceId: Record<string, string>;
};

function display(value: string | number | undefined): string {
  return value === undefined || value === "" ? "Not reported in retrieved text" : String(value);
}

export function EvidenceStudyTable({ studies, titlesByEvidenceId }: EvidenceStudyTableProps) {
  const researchStudies = studies.filter(
    (study) =>
      study.extractionBasis === "abstract" ||
      study.extractionBasis === "full_text" ||
      study.extractionBasis === "registry",
  );
  if (researchStudies.length === 0) return null;

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="border-b border-border px-5 py-4">
        <p className="rule-label">Structured evidence extraction</p>
        <h2 className="mt-1 text-base font-semibold text-foreground">
          Study characteristics and reported findings
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Fields are copied from retrieved source text. Missing details remain unreported;
          abstract-based extraction is not a full-text review.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-[980px] w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-border bg-background/60">
              {[
                "Study / extraction",
                "Design",
                "Population",
                "Sample",
                "Intervention",
                "Comparator",
                "Outcomes and findings",
                "Limitations",
              ].map((heading) => (
                <th key={heading} className="px-3 py-3 align-top font-semibold text-muted-foreground">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {researchStudies.map((study) => (
              <tr key={study.evidenceId} className="border-b border-border last:border-b-0">
                <td className="max-w-56 px-3 py-3 align-top">
                  <p className="font-semibold text-foreground">
                    {titlesByEvidenceId[study.evidenceId] ?? study.evidenceId}
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    {study.extractionBasis.replace("_", " ")} · {study.extractionStatus}
                  </p>
                  <details className="mt-2">
                    <summary className="cursor-pointer font-medium text-primary">
                      Supporting passages ({study.passages.length})
                    </summary>
                    <ol className="mt-2 list-decimal space-y-2 pl-4 text-muted-foreground">
                      {study.passages.map((passage) => (
                        <li key={passage.id}>
                          <p>{passage.text}</p>
                          <p className="mt-1 break-all font-mono text-[10px]">
                            Passage {passage.id.slice(passage.id.lastIndexOf(":") + 1)} · SHA-256{" "}
                            {passage.contentHash.slice(0, 16)}…
                          </p>
                        </li>
                      ))}
                    </ol>
                  </details>
                </td>
                <td className="px-3 py-3 align-top text-foreground">
                  {display(study.studyDesign)}
                </td>
                <td className="max-w-48 px-3 py-3 align-top text-foreground">
                  {display(study.population)}
                </td>
                <td className="px-3 py-3 align-top text-foreground">
                  {display(study.sampleSize)}
                </td>
                <td className="max-w-48 px-3 py-3 align-top text-foreground">
                  {display(study.intervention)}
                </td>
                <td className="max-w-48 px-3 py-3 align-top text-foreground">
                  {display(study.comparator)}
                </td>
                <td className="max-w-64 px-3 py-3 align-top text-foreground">
                  {study.outcomes.length
                    ? study.outcomes.map((outcome) => (
                        <div
                          key={outcome.passageIds.join("-")}
                          className="mb-2 last:mb-0"
                        >
                          <p className="font-semibold">{outcome.name}</p>
                          <p className="mt-1">{outcome.resultText}</p>
                        </div>
                      ))
                    : "No explicitly labelled outcome extracted"}
                </td>
                <td className="max-w-48 px-3 py-3 align-top text-foreground">
                  {study.limitations.length
                    ? study.limitations.join(" ")
                    : "Not reported in retrieved text"}
                  {study.followUp ? (
                    <p className="mt-2 text-muted-foreground">Follow-up: {study.followUp}</p>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Download, MessageSquareText, RotateCcw, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EvidenceComparison } from "@/components/EvidenceComparison";
import { SafetyNotice } from "@/components/SafetyNotice";
import { SourceCard } from "@/components/SourceCard";
import type { Source } from "@/data/mockResponses";
import { EvidenceStudyTable } from "@/components/EvidenceStudyTable";
import type { EvidenceDirectionalDisagreement } from "@/lib/evidence/comparison";
import type { ExtractedStudyEvidence } from "@/lib/evidence/types";
import { exportBibliography, triggerTextDownload } from "@/lib/citations";

type EvidenceSearchResponse = {
  query: string;
  sources: Source[];
  studies: ExtractedStudyEvidence[];
  studyTitles: Record<string, string>;
  directionalDisagreements: EvidenceDirectionalDisagreement[];
  status: {
    pubmed: "ok" | "skipped" | "unavailable";
    trusted: "ok" | "skipped" | "unavailable";
    rag: "ok" | "not_configured" | "unavailable";
  };
  ragDiagnostics: {
    count: number;
    removedAsDuplicate: number;
    removedByThreshold: number;
    removedByFilter: number;
    latencyMs: number;
  } | null;
  warnings: string[];
};

export const Route = createFileRoute("/evidence")({
  component: EvidenceExplorerPage,
});

function EvidenceExplorerPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [sourceType, setSourceType] = useState<"all" | "pubmed" | "guidance">("all");
  const [yearFrom, setYearFrom] = useState("");
  const [yearTo, setYearTo] = useState("");
  const [studyType, setStudyType] = useState("");
  const [sort, setSort] = useState<"relevance" | "newest" | "oldest">("relevance");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<EvidenceSearchResponse | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [comparing, setComparing] = useState(false);

  const runSearch = async () => {
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setError("Please enter at least 3 characters to search evidence sources.");
      return;
    }
    setError(null);
    setIsLoading(true);
    setSelectedIndices([]);
    setComparing(false);
    try {
      const res = await fetch("/api/evidence/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          sourceType,
          yearFrom: yearFrom.trim() || undefined,
          yearTo: yearTo.trim() || undefined,
          studyType: studyType.trim() || undefined,
          limit: 10,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as EvidenceSearchResponse & {
        error?: string;
      };
      if (!res.ok) {
        throw new Error(payload.error || "Unable to search evidence sources.");
      }
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Evidence search failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const sortedSources = useMemo(() => {
    if (!data) return [];
    return [...data.sources].sort((a, b) => {
      if (sort === "relevance") return (b.relevance ?? 0) - (a.relevance ?? 0);
      const ya = Number(a.publicationYear) || 0;
      const yb = Number(b.publicationYear) || 0;
      if (!ya && !yb) return 0;
      if (!ya) return 1;
      if (!yb) return -1;
      return sort === "newest" ? yb - ya : ya - yb;
    });
  }, [data, sort]);

  const toggleSelect = (index: number) => {
    setSelectedIndices((curr) =>
      curr.includes(index)
        ? curr.filter((i) => i !== index)
        : curr.length < 3
          ? [...curr, index]
          : curr,
    );
  };

  const handleExport = (format: "bibtex" | "markdown") => {
    const chosen =
      selectedIndices.length > 0
        ? selectedIndices.map((i) => sortedSources[i]!).filter(Boolean)
        : sortedSources;
    if (chosen.length === 0) return;
    const content = exportBibliography(chosen, format);
    triggerTextDownload(
      `evidence-bibliography.${format === "bibtex" ? "bib" : "md"}`,
      content,
      format === "bibtex" ? "application/x-bibtex;charset=utf-8" : "text/markdown;charset=utf-8",
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
      <div>
        <p className="rule-label">Literature &amp; guidance discovery</p>
        <h1 className="mt-1 font-display text-3xl text-foreground">Research Evidence Explorer</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Query live PubMed peer-reviewed literature, WHO/MedlinePlus health guidance, and optional
          indexed RAG chunks with metadata filters and citation export.
        </p>
      </div>

      {/* Search & Filters */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runSearch();
        }}
        className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4 sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3.5 top-3.5 size-4 text-muted-foreground"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search medical or research topic (e.g., SGLT2 inhibitors heart failure)…"
              aria-label="Evidence search query"
              className="h-11 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            {isLoading ? "Searching…" : "Search evidence"}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-muted-foreground">Source type</span>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as "all" | "pubmed" | "guidance")}
              className="h-9 rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
            >
              <option value="all">All sources</option>
              <option value="pubmed">PubMed research</option>
              <option value="guidance">WHO / MedlinePlus</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-muted-foreground">Year from</span>
            <input
              type="text"
              autoComplete="off"
              inputMode="numeric"
              maxLength={4}
              placeholder="2018"
              value={yearFrom}
              onChange={(e) => setYearFrom(e.target.value.replace(/[^\d]/g, ""))}
              className="h-9 rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-muted-foreground">Year to</span>
            <input
              type="text"
              autoComplete="off"
              inputMode="numeric"
              maxLength={4}
              placeholder="2026"
              value={yearTo}
              onChange={(e) => setYearTo(e.target.value.replace(/[^\d]/g, ""))}
              className="h-9 rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-muted-foreground">Study type contains</span>
            <input
              type="text"
              autoComplete="off"
              placeholder="trial, review, cohort"
              value={studyType}
              onChange={(e) => setStudyType(e.target.value)}
              className="h-9 rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-muted-foreground">Sort by</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as "relevance" | "newest" | "oldest")}
              className="h-9 rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
            >
              <option value="relevance">Relevance</option>
              <option value="newest">Newest publication</option>
              <option value="oldest">Oldest publication</option>
            </select>
          </label>
        </div>
      </form>

      {error ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl border border-destructive/40 bg-card p-5"
        >
          <p className="text-sm text-foreground">{error}</p>
          <button
            type="button"
            onClick={() => void runSearch()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground"
          >
            <RotateCcw aria-hidden className="size-3.5" />
            Retry
          </button>
        </div>
      ) : null}

      {isLoading ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl border border-border bg-card" />
          ))}
        </div>
      ) : null}

      {!isLoading && data ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <strong className="text-foreground">{sortedSources.length} source(s)</strong>
              <span>· PubMed: {data.status.pubmed}</span>
              <span>· Guidance: {data.status.trusted}</span>
              <span>· RAG: {data.status.rag}</span>
              {data.ragDiagnostics ? (
                <span>
                  (deduped {data.ragDiagnostics.removedAsDuplicate}, {data.ragDiagnostics.latencyMs}
                  ms)
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={sortedSources.length === 0}
                onClick={() => handleExport("bibtex")}
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface disabled:opacity-40"
              >
                <Download aria-hidden className="size-3.5" />
                BibTeX
              </button>
              <button
                type="button"
                disabled={sortedSources.length === 0}
                onClick={() => handleExport("markdown")}
                className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface disabled:opacity-40"
              >
                <Download aria-hidden className="size-3.5" />
                Markdown
              </button>
              <button
                type="button"
                onClick={() =>
                  void navigate({
                    to: "/assistant",
                    search: { q: `Summarize current evidence on ${data.query}` },
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                <MessageSquareText aria-hidden className="size-3.5" />
                Ask Assistant
              </button>
            </div>
          </div>

          {data.warnings.length > 0 ? (
            <div
              role="status"
              className="rounded-lg border border-notice-border bg-notice px-4 py-3 text-xs text-notice-foreground"
            >
              {data.warnings.join(" ")}
            </div>
          ) : null}

          <EvidenceStudyTable studies={data.studies} titlesByEvidenceId={data.studyTitles} />

          {data.directionalDisagreements.length > 0 ? (
            <div
              role="status"
              className="rounded-lg border border-notice-border bg-notice px-4 py-3 text-xs text-notice-foreground"
            >
              <p className="font-semibold">Potential differences in reported outcome direction</p>
              <p className="mt-1">
                These records use matching extracted outcome labels but report opposing direction
                terms. This is a review flag, not proof of a clinical contradiction; differences in
                populations, measures, comparators and follow-up require expert interpretation.
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                {data.directionalDisagreements.map((item) => (
                  <li key={item.outcomeName}>
                    {item.outcomeName} ({item.evidenceIds.length} records)
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {selectedIndices.length > 0 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/30 bg-surface px-4 py-3">
              <p className="text-xs font-semibold text-foreground">
                {selectedIndices.length} of 3 selected for comparison or export
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIndices([]);
                    setComparing(false);
                  }}
                  className="rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-foreground"
                >
                  Clear
                </button>
                <button
                  type="button"
                  disabled={selectedIndices.length < 2}
                  onClick={() => setComparing(true)}
                  className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
                >
                  Compare selected
                </button>
              </div>
            </div>
          ) : null}

          {comparing ? (
            <EvidenceComparison
              sources={selectedIndices.map((i) => sortedSources[i]!).filter(Boolean)}
              onClose={() => setComparing(false)}
              onClear={() => {
                setSelectedIndices([]);
                setComparing(false);
              }}
            />
          ) : null}

          {sortedSources.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center">
              <p className="text-sm font-medium text-foreground">No matching evidence found</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Try broader keywords, clear the year/study-type filters, or check both source types.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedSources.map((source, index) => {
                const selected = selectedIndices.includes(index);
                const disabled = !selected && selectedIndices.length >= 3;
                return (
                  <div
                    key={source.url ?? `${source.title}-${index}`}
                    className="rounded-xl border border-border bg-card p-2"
                  >
                    <label className="flex items-center gap-2.5 px-3 pt-2 pb-1 text-xs text-muted-foreground">
                      <input
                        type="checkbox"
                        checked={selected}
                        disabled={disabled}
                        onChange={() => toggleSelect(index)}
                        className="accent-primary"
                      />
                      <span>Select for comparison / bibliography export</span>
                    </label>
                    <SourceCard source={source} />
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : null}

      {!isLoading && !data && !error ? (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="font-display text-xl text-foreground">Search real biomedical sources</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Enter a topic above to retrieve live PubMed records and authoritative WHO / MedlinePlus
            guidance. No results are fabricated.
          </p>
        </div>
      ) : null}

      <SafetyNotice compact />
    </div>
  );
}

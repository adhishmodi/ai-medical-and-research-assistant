import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, BookOpen, FileText, History, MessageSquareText } from "lucide-react";
import { useState } from "react";
import { useResearchHistory } from "@/components/ResearchHistory";
import { SafetyNotice } from "@/components/SafetyNotice";
import { EXAMPLE_QUESTIONS } from "@/data/mockResponses";

const TITLE = "AI Medical & Research Assistant";
const DESCRIPTION =
  "Explore medical and biomedical information with an AI-powered research assistant. Educational use only — not a diagnosis.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomeDashboard,
});

function HomeDashboard() {
  const navigate = useNavigate();
  const [quickQuestion, setQuickQuestion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const { sessions } = useResearchHistory();

  const submitQuestion = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed.length < 6) {
      setError("Please enter a question of at least 6 characters.");
      return;
    }
    setError(null);
    void navigate({ to: "/assistant", search: { q: trimmed } });
  };

  return (
    <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8 sm:py-12 space-y-8">
      {/* Hero & Quick Composer */}
      <section className="rounded-xl border border-border bg-card p-6 shadow-sm sm:p-9">
        <p className="rule-label">Educational medical &amp; biomedical research platform</p>
        <h1 className="mt-3 font-display text-3xl leading-tight text-foreground sm:text-4xl">
          AI Medical &amp; Research Assistant
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
          Ask medical or biomedical research questions, explore peer-reviewed PubMed studies and
          WHO/MedlinePlus guidance, compare sources side by side, and analyze uploaded research
          documents with grounded citations.
        </p>

        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            submitQuestion(quickQuestion);
          }}
        >
          <label htmlFor="home-quick-question" className="rule-label block">
            Start a research question
          </label>
          <div className="mt-2.5 flex flex-col gap-3 sm:flex-row">
            <input
              id="home-quick-question"
              type="text"
              value={quickQuestion}
              onChange={(e) => {
                setQuickQuestion(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g., What does recent research report on insulin resistance?"
              className="min-h-12 flex-1 rounded-lg border border-input bg-background px-4 text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            />
            <button
              type="submit"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Ask Assistant
              <ArrowRight aria-hidden className="size-4" />
            </button>
          </div>
          {error ? (
            <p role="alert" className="mt-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </form>

        <div className="mt-6 border-t border-border pt-5">
          <p className="rule-label">Example prompts</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {EXAMPLE_QUESTIONS.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => submitQuestion(example)}
                className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm text-secondary-foreground transition-colors hover:border-ring hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {example}
              </button>
            ))}
          </div>
        </div>
      </section>

      <SafetyNotice compact />

      {/* Workspace Navigation Cards */}
      <section aria-labelledby="workspace-heading">
        <h2 id="workspace-heading" className="rule-label mb-4">
          Research workspace
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              to: "/assistant" as const,
              title: "AI Assistant",
              desc: "Multi-turn conversation with progressive streaming, follow-up context, and verified citations.",
              icon: MessageSquareText,
            },
            {
              to: "/evidence" as const,
              title: "Evidence Explorer",
              desc: "Search PubMed, WHO, and MedlinePlus with filters, side-by-side comparison, and BibTeX export.",
              icon: BookOpen,
            },
            {
              to: "/documents" as const,
              title: "Document Analysis",
              desc: "Upload PDF, TXT, or Markdown papers for structured summarization and chunk-cited Q&A.",
              icon: FileText,
            },
            {
              to: "/history" as const,
              title: "Research History",
              desc: "Search, revisit, rename, export, or delete previous local and account-saved sessions.",
              icon: History,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 transition-colors hover:border-ring hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <div>
                  <span className="inline-flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Icon aria-hidden className="size-4" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {card.desc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  Open{" "}
                  <ArrowRight
                    aria-hidden
                    className="size-3.5 transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Local Sessions (Real Only — No Fake Activity Stats) */}
      <section className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="rule-label">Recent sessions</p>
            <h2 className="mt-1 font-display text-xl text-foreground">Continue your research</h2>
          </div>
          <Link
            to="/history"
            className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
          >
            View all history
          </Link>
        </div>
        {sessions.length === 0 ? (
          <div className="mt-4 rounded-lg border border-dashed border-border bg-surface px-5 py-6 text-center">
            <p className="text-sm font-medium text-foreground">No saved conversations yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Ask a question in the AI Assistant and save it to build your research history.
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-border rounded-lg border border-border">
            {sessions.slice(0, 3).map((session) => (
              <Link
                key={session.id}
                to="/assistant"
                search={{ q: session.question }}
                className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-surface"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{session.question}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {new Date(session.createdAt).toLocaleString()} · {session.answer.sources.length}{" "}
                    source(s)
                  </p>
                </div>
                <ArrowRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

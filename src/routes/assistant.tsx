import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUp,
  BookmarkPlus,
  Brain,
  FileDown,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Square,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnswerPanel, AnswerSkeleton } from "@/components/AnswerPanel";
import { useAuth } from "@/components/AuthContext";
import { useResearchHistory } from "@/components/ResearchHistory";
import { ResearchReport } from "@/components/ResearchReport";
import { SafetyNotice } from "@/components/SafetyNotice";
import { EXAMPLE_QUESTIONS } from "@/data/mockResponses";
import type { FullAssistantResult, StreamEvent } from "@/lib/assistant-core.server";
import { askAssistant } from "@/lib/assistant.functions";

type AssistantSearch = {
  q?: string;
  sessionId?: string;
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  answer?: FullAssistantResult;
  error?: string;
  timestamp: string;
};

export const Route = createFileRoute("/assistant")({
  validateSearch: (search: Record<string, unknown>): AssistantSearch => ({
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["sessionId"] === "string" ? { sessionId: search["sessionId"] } : {}),
  }),
  component: AssistantWorkspace,
});

function AssistantWorkspace() {
  const search = Route.useSearch();
  const { user, authFetch } = useAuth();
  const { saveSession } = useResearchHistory();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState(search.q ?? "");
  const [useContext, setUseContext] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [ragTopK, setRagTopK] = useState(8);
  const [ragMinSimilarity, setRagMinSimilarity] = useState(0.45);
  const [ragSourceType, setRagSourceType] = useState<"all" | "pubmed" | "guidance">("all");
  const [ragYearFrom, setRagYearFrom] = useState("");
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    search.sessionId ?? null,
  );

  const [isStreaming, setIsStreaming] = useState(false);
  const [stageMessage, setStageMessage] = useState<string | null>(null);
  const [streamPreview, setStreamPreview] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [lastFailedQuestion, setLastFailedQuestion] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [reportForId, setReportForId] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const autoRanRef = useRef<string | null>(null);

  // Auto-grow the single-line pill textarea smoothly for multiline input
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  // Load saved server conversation if navigated with ?sessionId=
  useEffect(() => {
    if (!search.sessionId || !user) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await authFetch(`/api/conversations/${encodeURIComponent(search.sessionId!)}`);
        if (!res.ok) return;
        const data = (await res.json()) as {
          conversation: {
            id: string;
            messages: Array<{
              id: string;
              role: "user" | "assistant" | "system";
              content: string;
              answer?: FullAssistantResult | null;
              createdAt: string;
            }>;
          };
        };
        if (cancelled) return;
        setActiveConversationId(data.conversation.id);
        setMessages(
          data.conversation.messages
            .filter((m): m is typeof m & { role: "user" | "assistant" } => m.role !== "system")
            .map((m) => ({
              id: m.id,
              role: m.role,
              content: m.content,
              ...(m.answer ? { answer: m.answer } : {}),
              timestamp: m.createdAt,
            })),
        );
      } catch {
        // Leave empty
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [search.sessionId, user, authFetch]);

  const sendQuestion = useCallback(
    async (questionText: string) => {
      const trimmed = questionText.trim();
      if (trimmed.length === 0) {
        setValidationError("Please enter a question before submitting.");
        return;
      }
      if (trimmed.length < 6) {
        setValidationError(
          "Please write a slightly longer question (at least 6 characters) so the assistant can respond usefully.",
        );
        return;
      }
      if (isStreaming) return;

      setValidationError(null);
      setRequestError(null);
      setLastFailedQuestion(null);
      setSaveNotice(null);
      setIsStreaming(true);
      setStageMessage("Connecting to assistant pipeline…");
      setStreamPreview("");

      const userMsg: ChatMessage = {
        id: `u_${Date.now()}`,
        role: "user",
        content: trimmed,
        timestamp: new Date().toISOString(),
      };

      const historyPayload = useContext
        ? messages.slice(-6).map((m) => ({
            role: m.role,
            content:
              m.role === "assistant" && m.answer
                ? `${m.answer.topic}: ${m.answer.summary}`
                : m.content,
          }))
        : [];

      setMessages((prev) => [...prev, userMsg]);
      setInput("");

      window.setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 80);

      const ragOptions = {
        topK: ragTopK,
        minSimilarity: ragMinSimilarity,
        sourceType: ragSourceType,
        ...(ragYearFrom && /^\d{4}$/.test(ragYearFrom) ? { yearFrom: ragYearFrom } : {}),
      };

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/chat/stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: trimmed, history: historyPayload, ragOptions }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error("Streaming endpoint unavailable; retrying via standard request.");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let completedResult: FullAssistantResult | null = null;
        let streamError: string | null = null;

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split(/\n\n/);
          buffer = frames.pop() ?? "";

          for (const frame of frames) {
            const line = frame.split(/\r?\n/).find((l) => l.trim().startsWith("data:"));
            if (!line) continue;
            const raw = line.trim().slice(5).trim();
            if (!raw) continue;
            try {
              const evt = JSON.parse(raw) as StreamEvent;
              if (evt.type === "stage") {
                setStageMessage(evt.message);
              } else if (evt.type === "delta") {
                setStreamPreview((prev) => (prev + evt.text).slice(-1400));
              } else if (evt.type === "complete") {
                completedResult = evt.result;
              } else if (evt.type === "error") {
                streamError = evt.message;
              }
            } catch {
              // Ignore malformed event chunk
            }
          }
        }

        if (streamError) {
          throw new Error(streamError);
        }

        if (!completedResult) {
          completedResult = await askAssistant({
            data: { question: trimmed, history: historyPayload, ragOptions },
          });
        }

        const assistantMsg: ChatMessage = {
          id: `a_${Date.now()}`,
          role: "assistant",
          content: completedResult.summary,
          answer: completedResult,
          timestamp: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        if (controller.signal.aborted) {
          setRequestError("Generation cancelled. Your typed question has been restored.");
          setInput(trimmed);
          setLastFailedQuestion(trimmed);
        } else {
          // Graceful single fallback to server function
          try {
            setStageMessage("Completing request via fallback channel…");
            const fallbackResult = await askAssistant({
              data: { question: trimmed, history: historyPayload, ragOptions },
            });
            setMessages((prev) => [
              ...prev,
              {
                id: `a_${Date.now()}`,
                role: "assistant",
                content: fallbackResult.summary,
                answer: fallbackResult,
                timestamp: new Date().toISOString(),
              },
            ]);
          } catch (fallbackErr) {
            setInput(trimmed);
            setLastFailedQuestion(trimmed);
            setRequestError(
              fallbackErr instanceof Error
                ? fallbackErr.message
                : err instanceof Error
                  ? err.message
                  : "Something went wrong while preparing the response.",
            );
          }
        }
      } finally {
        abortRef.current = null;
        setIsStreaming(false);
        setStageMessage(null);
        setStreamPreview("");
        window.setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
      }
    },
    [isStreaming, messages, useContext, ragTopK, ragMinSimilarity, ragSourceType, ragYearFrom],
  );

  // Auto-run query passed from Home dashboard (?q=...)
  useEffect(() => {
    if (search.q && autoRanRef.current !== search.q && !search.sessionId) {
      autoRanRef.current = search.q;
      void sendQuestion(search.q);
    }
  }, [search.q, search.sessionId, sendQuestion]);

  const handleSaveConversation = async () => {
    if (messages.length === 0) return;
    const lastPair = [...messages].reverse().find((m) => m.role === "assistant" && m.answer);
    const firstUser = messages.find((m) => m.role === "user");

    // Always support local browser saving for guest users or offline continuity
    if (lastPair?.answer && firstUser) {
      saveSession(firstUser.content, lastPair.answer);
    }

    if (user) {
      try {
        const res = await authFetch("/api/conversations/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...(activeConversationId ? { id: activeConversationId } : {}),
            title: firstUser?.content.slice(0, 120) || "Research conversation",
            messages: messages.map((m) => ({
              role: m.role,
              content: m.content,
              answer: m.answer ?? null,
              routeCategory: m.answer?.meta.routeCategory ?? null,
              providerLabel: m.answer?.meta.providerLabel ?? null,
            })),
          }),
        });
        if (res.ok) {
          const data = (await res.json()) as { conversation: { id: string } };
          setActiveConversationId(data.conversation.id);
          setSaveNotice("Saved to your account and browser history.");
          return;
        }
      } catch {
        // Fall through to local save notice
      }
    }
    setSaveNotice("Saved locally in this browser.");
  };

  const handleNewConversation = () => {
    abortRef.current?.abort();
    setMessages([]);
    setActiveConversationId(null);
    setInput("");
    setValidationError(null);
    setRequestError(null);
    setLastFailedQuestion(null);
    setSaveNotice(null);
    setReportForId(null);
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-6 sm:px-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="rule-label">Conversational workspace</p>
          <h1 className="mt-1 font-display text-2xl text-foreground sm:text-3xl">
            AI Medical &amp; Research Assistant
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ask questions and follow up in context with verified PubMed, WHO, and MedlinePlus
            sources.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowSettings((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface"
          >
            <SlidersHorizontal aria-hidden className="size-3.5" />
            Retrieval settings
          </button>
          {messages.length > 0 ? (
            <>
              <button
                type="button"
                onClick={handleSaveConversation}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface"
              >
                <BookmarkPlus aria-hidden className="size-3.5" />
                Save
              </button>
              <button
                type="button"
                onClick={handleNewConversation}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface"
              >
                <Trash2 aria-hidden className="size-3.5" />
                New chat
              </button>
            </>
          ) : null}
        </div>
      </div>

      {/* Collapsible RAG & Context Settings */}
      {showSettings ? (
        <section className="rounded-xl border border-border bg-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">
              Context &amp; RAG retrieval controls
            </h2>
            <label className="inline-flex items-center gap-2 text-xs text-foreground">
              <input
                type="checkbox"
                checked={useContext}
                onChange={(e) => setUseContext(e.target.checked)}
                className="accent-primary"
              />
              Include prior turns for follow-ups
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-muted-foreground">RAG Top-K ({ragTopK})</span>
              <input
                type="range"
                min={1}
                max={20}
                value={ragTopK}
                onChange={(e) => setRagTopK(Number(e.target.value))}
                className="accent-primary"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-muted-foreground">
                Min similarity ({ragMinSimilarity.toFixed(2)})
              </span>
              <input
                type="range"
                min={0}
                max={0.95}
                step={0.05}
                value={ragMinSimilarity}
                onChange={(e) => setRagMinSimilarity(Number(e.target.value))}
                className="accent-primary"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-muted-foreground">Source filter</span>
              <select
                value={ragSourceType}
                onChange={(e) => setRagSourceType(e.target.value as "all" | "pubmed" | "guidance")}
                className="h-9 rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
              >
                <option value="all">All sources</option>
                <option value="pubmed">PubMed research only</option>
                <option value="guidance">Health guidance only</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-muted-foreground">Published year from</span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="e.g. 2020"
                value={ragYearFrom}
                onChange={(e) => setRagYearFrom(e.target.value.replace(/[^\d]/g, ""))}
                className="h-9 rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
              />
            </label>
          </div>
          <p className="text-[11px] text-muted-foreground">
            RAG vector parameters apply when Supabase pgvector is configured. Live PubMed, WHO, and
            MedlinePlus retrieval runs on applicable medical/research queries regardless.
          </p>
        </section>
      ) : null}

      {saveNotice ? (
        <div
          role="status"
          className="rounded-lg border border-border bg-accent/60 px-4 py-2.5 text-xs font-medium text-accent-foreground"
        >
          {saveNotice}
        </div>
      ) : null}

      {/* Conversation Thread */}
      {messages.length === 0 && !isStreaming ? (
        <section className="rounded-xl border border-dashed border-border bg-card p-6 sm:p-8 text-center">
          <h2 className="font-display text-xl text-foreground">Start a research conversation</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
            Ask about mechanisms, diseases, study findings, or medications, then ask follow-up
            questions to compare evidence and inspect citations.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {EXAMPLE_QUESTIONS.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => void sendQuestion(example)}
                className="rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-secondary-foreground hover:border-ring hover:bg-accent"
              >
                {example}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="space-y-6" aria-live="polite">
          {messages.map((msg, idx) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-2xl rounded-2xl rounded-tr-sm border border-primary/20 bg-primary px-5 py-3.5 text-primary-foreground shadow-sm">
                    <p className="text-[11px] font-semibold uppercase tracking-wide opacity-80">
                      You
                    </p>
                    <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap break-words">
                      {msg.content}
                    </p>
                  </div>
                </div>
              );
            }

            if (!msg.answer) return null;
            const prevUser = [...messages.slice(0, idx)].reverse().find((m) => m.role === "user");
            const askedQuestion = prevUser?.content ?? "Research question";
            const showReport = reportForId === msg.id;

            return (
              <div key={msg.id} className="space-y-3">
                {/* Response provenance bar */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full border border-border bg-card px-2.5 py-0.5 font-medium text-foreground">
                    Route: {msg.answer.meta.routeCategory}
                  </span>
                  <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-muted-foreground">
                    {msg.answer.meta.responseMode === "live_ai"
                      ? `Live AI · ${msg.answer.meta.providerLabel}`
                      : "Curated offline reference fallback"}
                  </span>
                  <span className="text-muted-foreground">
                    Direct PubMed results: {msg.answer.meta.retrieval.pubmedCount} · Direct guidance
                    results: {msg.answer.meta.retrieval.trustedCount}
                    {msg.answer.meta.retrieval.ragConfigured
                      ? ` · Indexed RAG matches: ${msg.answer.meta.retrieval.ragCount}`
                      : ""}
                  </span>
                </div>

                {msg.answer.meta.generationIssue ? (
                  <p
                    role="status"
                    className="rounded-lg border border-notice-border bg-notice px-3 py-2 text-xs text-notice-foreground"
                  >
                    {msg.answer.meta.generationIssue === "provider_not_configured"
                      ? "Live AI is not configured for this deployment. Configure a server-side AI provider key to enable generated answers."
                      : "The configured live AI provider did not return a valid answer. Check provider configuration and server logs; this response is an offline fallback."}
                  </p>
                ) : null}

                {msg.answer.meta.safetyFirst ? (
                  <div
                    role="alert"
                    className="rounded-lg border border-notice-border bg-notice px-4 py-3 text-sm text-notice-foreground"
                  >
                    <strong className="font-semibold">Safety-first guidance:</strong> This query was
                    flagged for urgent or medication safety context. Do not delay professional or
                    emergency medical care.
                  </div>
                ) : null}

                <AnswerPanel
                  answer={msg.answer}
                  question={askedQuestion}
                  claims={msg.answer.meta.claimAudit?.claims ?? []}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
                  <p className="text-xs text-muted-foreground">
                    Export this evidence set as a structured report or Markdown file.
                  </p>
                  <button
                    type="button"
                    onClick={() => setReportForId(showReport ? null : msg.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface"
                  >
                    <FileDown aria-hidden className="size-3.5" />
                    {showReport ? "Hide report" : "View report"}
                  </button>
                </div>

                {showReport ? (
                  <ResearchReport
                    question={askedQuestion}
                    answer={msg.answer}
                    onClose={() => setReportForId(null)}
                  />
                ) : null}

                {/* Follow-up suggestions */}
                {idx === messages.length - 1 && msg.answer.meta.followUpSuggestions.length > 0 ? (
                  <div className="pt-1">
                    <p className="rule-label mb-2">Suggested follow-ups</p>
                    <div className="flex flex-wrap gap-2">
                      {msg.answer.meta.followUpSuggestions.map((followUp) => (
                        <button
                          key={followUp}
                          type="button"
                          disabled={isStreaming}
                          onClick={() => void sendQuestion(followUp)}
                          className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs text-foreground transition-colors hover:border-ring hover:bg-accent disabled:opacity-50"
                        >
                          {followUp}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}

          {isStreaming ? (
            <div className="space-y-3">
              <div
                role="status"
                aria-live="polite"
                className="flex items-center justify-between gap-4 rounded-xl border border-primary/30 bg-surface px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    aria-hidden
                    className="size-4 shrink-0 animate-spin rounded-full border-2 border-primary border-t-transparent"
                  />
                  <p className="truncate text-sm font-medium text-foreground">
                    {stageMessage || "Working on your question…"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => abortRef.current?.abort()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-background"
                >
                  <Square aria-hidden className="size-3" />
                  Stop
                </button>
              </div>
              {streamPreview ? (
                <div className="rounded-xl border border-border bg-card px-5 py-4">
                  <p className="rule-label">Streaming draft</p>
                  <p className="mt-2 font-mono text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap break-words max-h-40 overflow-y-auto">
                    {streamPreview}
                  </p>
                </div>
              ) : (
                <AnswerSkeleton />
              )}
            </div>
          ) : null}
        </div>
      )}

      {requestError ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/40 bg-card p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm text-foreground">{requestError}</p>
          {lastFailedQuestion ? (
            <button
              type="button"
              onClick={() => void sendQuestion(lastFailedQuestion)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <RotateCcw aria-hidden className="size-3.5" />
              Retry
            </button>
          ) : null}
        </div>
      ) : null}

      <div ref={bottomRef} />

      {/* Sticky Pill Composer (ChatGPT / Gemini style) */}
      <section className="sticky bottom-0 z-20 -mx-2 bg-gradient-to-t from-background via-background/95 to-transparent px-2 pb-3 pt-4 sm:-mx-4 sm:px-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendQuestion(input);
          }}
          className="flex flex-col gap-1.5"
        >
          <div className="flex items-end gap-1.5 rounded-[28px] border border-border bg-card p-1.5 pl-2 shadow-md transition-shadow focus-within:border-ring/60 focus-within:ring-2 focus-within:ring-ring/20">
            <Link
              to="/documents"
              aria-label="Upload research document"
              title="Upload a research document"
              className="mb-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Plus aria-hidden className="size-5" />
            </Link>

            <label htmlFor="chat-composer" className="sr-only">
              Ask a medical or research question
            </label>
            <textarea
              ref={textareaRef}
              id="chat-composer"
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (validationError) setValidationError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendQuestion(input);
                }
              }}
              placeholder={
                messages.length > 0
                  ? "Ask a follow-up question…"
                  : "Ask a medical or research question"
              }
              aria-invalid={Boolean(validationError)}
              className="max-h-40 min-h-10 flex-1 min-w-0 resize-none overflow-y-auto bg-transparent px-2 py-2 text-sm leading-6 text-foreground outline-none placeholder:text-muted-foreground sm:text-[15px]"
            />

            <button
              type="button"
              onClick={() => setUseContext((prev) => !prev)}
              aria-pressed={useContext}
              title={
                useContext
                  ? "Follow-up context is on (click to turn off)"
                  : "Follow-up context is off (click to turn on)"
              }
              className={`mb-0.5 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                useContext
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-surface hover:text-foreground"
              }`}
            >
              <Brain aria-hidden className="size-4" />
              <span className="hidden sm:inline">Context</span>
            </button>

            {isStreaming ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                aria-label="Stop generating"
                title="Stop generating"
                className="mb-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Square aria-hidden className="size-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={input.trim().length === 0}
                aria-label="Send message"
                title="Send message"
                className="mb-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ArrowUp aria-hidden className="size-4 stroke-[2.25]" />
              </button>
            )}
          </div>

          {validationError ? (
            <p role="alert" className="px-4 text-xs text-destructive">
              {validationError}
            </p>
          ) : null}
        </form>
      </section>

      <SafetyNotice compact />
    </div>
  );
}

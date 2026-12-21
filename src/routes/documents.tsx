import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, Loader2, Send, Sparkles, Trash2, UploadCloud } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthContext";
import { SafetyNotice } from "@/components/SafetyNotice";

type DocumentSummary = {
  title: string;
  executiveSummary: string;
  keyFindings: string[];
  methodsOrDesign: string[];
  limitations: string[];
  clinicalRelevance: string;
  providerLabel: string;
};

type DocumentItem = {
  id: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  pageCount: number | null;
  wordCount: number;
  charCount: number;
  chunkCount: number;
  status: "processing" | "ready" | "failed";
  summary: DocumentSummary | null;
  createdAt: string;
};

type QaResponse = {
  answer: string;
  groundedPoints: string[];
  limitations: string[];
  citations: Array<{
    citationId: string;
    chunkIndex: number;
    score: number;
    excerpt: string;
  }>;
  providerLabel: string;
  responseMode: "live_ai" | "extractive_fallback";
};

const MAX_MB = 10;

export const Route = createFileRoute("/documents")({
  component: DocumentsPage,
});

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function DocumentsPage() {
  const { user, authFetch } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewChunks, setPreviewChunks] = useState<
    Array<{ chunkIndex: number; excerpt: string }>
  >([]);

  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [qaQuestion, setQaQuestion] = useState("");
  const [qaHistory, setQaHistory] = useState<Array<{ question: string; result: QaResponse }>>([]);

  const loadDocuments = useCallback(async () => {
    if (!user) {
      setDocuments([]);
      setSelectedId(null);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await authFetch("/api/documents/");
      if (!res.ok) throw new Error("Unable to load documents.");
      const data = (await res.json()) as { documents: DocumentItem[] };
      setDocuments(data.documents ?? []);
      if (!selectedId && data.documents.length > 0) {
        setSelectedId(data.documents[0]!.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load documents.");
    } finally {
      setIsLoading(false);
    }
  }, [user, authFetch, selectedId]);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

  useEffect(() => {
    if (!user || !selectedId) {
      setPreviewChunks([]);
      return;
    }
    let cancelled = false;
    setQaHistory([]);
    void (async () => {
      try {
        const res = await authFetch(`/api/documents/${encodeURIComponent(selectedId)}`);
        if (!res.ok) return;
        const data = (await res.json()) as {
          document: DocumentItem;
          previewChunks: Array<{ chunkIndex: number; excerpt: string }>;
        };
        if (cancelled) return;
        setDocuments((prev) => prev.map((d) => (d.id === data.document.id ? data.document : d)));
        setPreviewChunks(data.previewChunks ?? []);
      } catch {
        // Ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [selectedId, user, authFetch]);

  const handleUploadFile = async (file: File) => {
    setError(null);
    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".txt") && !lower.endsWith(".md")) {
      setError("Unsupported file type. Please select a .pdf, .txt, or .md file.");
      return;
    }
    if (file.size === 0) {
      setError("The selected file is empty.");
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`File exceeds the ${MAX_MB} MB upload limit.`);
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await authFetch("/api/documents/", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json().catch(() => ({}))) as {
        document?: DocumentItem;
        error?: string;
      };
      if (!res.ok || !data.document) {
        throw new Error(data.error || "Document upload failed.");
      }
      setDocuments((prev) => [data.document!, ...prev]);
      setSelectedId(data.document.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const selectedDoc = documents.find((d) => d.id === selectedId) ?? null;

  const handleSummarize = async () => {
    if (!selectedDoc) return;
    setError(null);
    setIsSummarizing(true);
    try {
      const res = await authFetch(
        `/api/documents/${encodeURIComponent(selectedDoc.id)}/summarize`,
        { method: "POST" },
      );
      const data = (await res.json().catch(() => ({}))) as {
        document?: DocumentItem;
        summary?: DocumentSummary;
        error?: string;
      };
      if (!res.ok || !data.summary) {
        throw new Error(data.error || "Unable to summarize document.");
      }
      setDocuments((prev) =>
        prev.map((d) => (d.id === selectedDoc.id ? { ...d, summary: data.summary! } : d)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Summarization failed.");
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleAsk = async () => {
    if (!selectedDoc) return;
    const trimmed = qaQuestion.trim();
    if (trimmed.length < 4) {
      setError("Please enter a document question of at least 4 characters.");
      return;
    }
    setError(null);
    setIsAsking(true);
    try {
      const res = await authFetch(`/api/documents/${encodeURIComponent(selectedDoc.id)}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      const data = (await res.json().catch(() => ({}))) as { result?: QaResponse; error?: string };
      if (!res.ok || !data.result) {
        throw new Error(data.error || "Unable to answer question.");
      }
      setQaHistory((prev) => [...prev, { question: trimmed, result: data.result! }]);
      setQaQuestion("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Document Q&A failed.");
    } finally {
      setIsAsking(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await authFetch(`/api/documents/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      setDocuments((prev) => {
        const next = prev.filter((d) => d.id !== id);
        if (selectedId === id) setSelectedId(next[0]?.id ?? null);
        return next;
      });
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl space-y-6 px-5 py-12 sm:px-8">
        <div>
          <p className="rule-label">Document analysis</p>
          <h1 className="mt-1 font-display text-3xl text-foreground">Research PDF Analysis</h1>
        </div>
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <FileText aria-hidden className="mx-auto size-10 text-muted-foreground" />
          <h2 className="mt-4 font-display text-xl text-foreground">Sign in to upload documents</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Uploaded research papers are private to your account. Sign in or create an account to
            extract PDF text, generate structured summaries, and ask citation-backed questions.
          </p>
          <Link
            to="/account"
            className="mt-5 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Go to Account
          </Link>
        </div>
        <SafetyNotice compact />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
      <div>
        <p className="rule-label">Document workspace</p>
        <h1 className="mt-1 font-display text-3xl text-foreground">
          Research Document Upload &amp; Analysis
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Upload synthetic or public research documents (.pdf, .txt, .md up to {MAX_MB} MB) for
          server-side text extraction, chunking, AI summarization, and cited Q&amp;A. Do not upload
          patient-identifiable records.
        </p>
      </div>

      {/* Upload Dropzone */}
      <section
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void handleUploadFile(file);
        }}
        className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
          dragActive ? "border-primary bg-accent/40" : "border-border bg-card"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md,application/pdf,text/plain,text/markdown"
          className="sr-only"
          id="document-upload-input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleUploadFile(file);
          }}
        />
        {isUploading ? (
          <div className="flex flex-col items-center gap-2 py-2">
            <Loader2 aria-hidden className="size-7 animate-spin text-primary" />
            <p className="text-sm font-medium text-foreground">
              Extracting text and indexing document chunks…
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <UploadCloud aria-hidden className="size-8 text-primary" />
            <p className="text-sm font-medium text-foreground">
              Drag &amp; drop a research PDF, TXT, or Markdown file here
            </p>
            <p className="text-xs text-muted-foreground">Maximum file size: {MAX_MB} MB</p>
            <label
              htmlFor="document-upload-input"
              className="mt-2 inline-flex cursor-pointer items-center justify-center rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Browse files
            </label>
          </div>
        )}
      </section>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/40 bg-card px-5 py-4 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Document List */}
        <aside className="rounded-xl border border-border bg-card p-4 lg:col-span-1 space-y-3">
          <h2 className="rule-label">Your documents ({documents.length})</h2>
          {isLoading ? (
            <div className="space-y-2">
              <div className="h-14 animate-pulse rounded-lg bg-muted" />
              <div className="h-14 animate-pulse rounded-lg bg-muted" />
            </div>
          ) : documents.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-surface p-4 text-xs text-muted-foreground">
              No documents uploaded yet. Upload a paper above to begin analysis.
            </p>
          ) : (
            <div className="space-y-2">
              {documents.map((doc) => {
                const active = doc.id === selectedId;
                return (
                  <div
                    key={doc.id}
                    className={`rounded-lg border p-3 transition-colors ${
                      active
                        ? "border-primary bg-accent/40"
                        : "border-border bg-background hover:bg-surface"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(doc.id)}
                      className="w-full text-left"
                    >
                      <p className="truncate text-sm font-medium text-foreground">{doc.filename}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {formatBytes(doc.sizeBytes)}
                        {doc.pageCount ? ` · ${doc.pageCount} pg` : ""} · {doc.wordCount} words
                      </p>
                    </button>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-primary">
                        {doc.summary ? "Summarized" : doc.status}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDelete(doc.id)}
                        aria-label={`Delete ${doc.filename}`}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* Analysis Workspace */}
        <section className="space-y-5 lg:col-span-2">
          {!selectedDoc ? (
            <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
              <p className="text-sm font-medium text-foreground">Select or upload a document</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Document metadata, summaries, and chunk-cited answers will appear here.
              </p>
            </div>
          ) : (
            <>
              <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="rule-label">Document metadata</p>
                    <h2 className="mt-1 font-display text-xl text-foreground break-words">
                      {selectedDoc.filename}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatBytes(selectedDoc.sizeBytes)}
                      {selectedDoc.pageCount ? ` · ${selectedDoc.pageCount} pages` : ""} ·{" "}
                      {selectedDoc.wordCount.toLocaleString()} words · {selectedDoc.chunkCount}{" "}
                      chunks
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isSummarizing}
                    onClick={() => void handleSummarize()}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                  >
                    <Sparkles aria-hidden className="size-3.5" />
                    {isSummarizing
                      ? "Summarizing…"
                      : selectedDoc.summary
                        ? "Regenerate summary"
                        : "Summarize document"}
                  </button>
                </div>

                {selectedDoc.summary ? (
                  <div className="space-y-4 border-t border-border pt-4">
                    <div>
                      <h3 className="rule-label">Executive summary</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-foreground">
                        {selectedDoc.summary.executiveSummary}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Generated via {selectedDoc.summary.providerLabel}
                      </p>
                    </div>
                    {selectedDoc.summary.keyFindings.length > 0 ? (
                      <div>
                        <h3 className="rule-label">Key findings</h3>
                        <ul className="mt-1.5 space-y-1.5 text-sm text-foreground list-disc pl-5">
                          {selectedDoc.summary.keyFindings.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {selectedDoc.summary.methodsOrDesign.length > 0 ? (
                      <div>
                        <h3 className="rule-label">Methods / design</h3>
                        <ul className="mt-1.5 space-y-1.5 text-sm text-foreground list-disc pl-5">
                          {selectedDoc.summary.methodsOrDesign.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {selectedDoc.summary.limitations.length > 0 ? (
                      <div>
                        <h3 className="rule-label">Limitations</h3>
                        <ul className="mt-1.5 space-y-1.5 text-sm text-muted-foreground list-disc pl-5">
                          {selectedDoc.summary.limitations.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <div>
                      <h3 className="rule-label">Educational &amp; clinical relevance</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {selectedDoc.summary.clinicalRelevance}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="border-t border-border pt-3 text-xs text-muted-foreground">
                    Click <strong>Summarize document</strong> to generate a structured summary from
                    the extracted text.
                  </p>
                )}
              </div>

              {/* Document Q&A */}
              <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                <div>
                  <p className="rule-label">Document-grounded Q&amp;A</p>
                  <h3 className="mt-1 font-display text-lg text-foreground">Ask this document</h3>
                </div>

                <form
                  className="flex flex-col gap-2 sm:flex-row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handleAsk();
                  }}
                >
                  <input
                    type="text"
                    value={qaQuestion}
                    onChange={(e) => setQaQuestion(e.target.value)}
                    placeholder="Ask about findings, population, limitations, or conclusions…"
                    aria-label="Question about uploaded document"
                    className="h-10 flex-1 rounded-lg border border-input bg-background px-3.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                  />
                  <button
                    type="submit"
                    disabled={isAsking}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
                  >
                    <Send aria-hidden className="size-3.5" />
                    {isAsking ? "Searching…" : "Ask"}
                  </button>
                </form>

                {qaHistory.length > 0 ? (
                  <div className="space-y-4 border-t border-border pt-4">
                    {qaHistory.map((item, idx) => (
                      <div
                        key={idx}
                        className="space-y-2.5 rounded-lg border border-border bg-surface p-4"
                      >
                        <p className="text-sm font-semibold text-foreground">{item.question}</p>
                        <p className="text-sm leading-relaxed text-foreground">
                          {item.result.answer}
                        </p>
                        {item.result.groundedPoints.length > 0 ? (
                          <ul className="space-y-1 text-xs text-foreground list-disc pl-5">
                            {item.result.groundedPoints.map((pt, i) => (
                              <li key={i}>{pt}</li>
                            ))}
                          </ul>
                        ) : null}
                        {item.result.citations.length > 0 ? (
                          <div className="space-y-1.5 pt-2 border-t border-border">
                            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                              Cited document chunks (
                              {item.result.responseMode === "live_ai"
                                ? item.result.providerLabel
                                : "extractive match"}
                              )
                            </p>
                            {item.result.citations.map((cite) => (
                              <div
                                key={cite.citationId}
                                className="rounded border border-border bg-background p-2.5 text-xs"
                              >
                                <p className="font-semibold text-primary">
                                  [{cite.citationId}] Chunk {cite.chunkIndex + 1} · match score{" "}
                                  {cite.score.toFixed(2)}
                                </p>
                                <p className="mt-1 text-muted-foreground">{cite.excerpt}</p>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>

              {previewChunks.length > 0 ? (
                <details className="rounded-xl border border-border bg-card p-5">
                  <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Inspect extracted text chunks ({previewChunks.length} preview)
                  </summary>
                  <div className="mt-3 space-y-2">
                    {previewChunks.map((chunk) => (
                      <div
                        key={chunk.chunkIndex}
                        className="rounded-lg border border-border bg-surface p-3 text-xs"
                      >
                        <p className="font-semibold text-foreground">
                          Chunk {chunk.chunkIndex + 1}
                        </p>
                        <p className="mt-1 text-muted-foreground">{chunk.excerpt}</p>
                      </div>
                    ))}
                  </div>
                </details>
              ) : null}
            </>
          )}
        </section>
      </div>

      <SafetyNotice compact />
    </div>
  );
}

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Check, Pencil, Search, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthContext";
import { useResearchHistory } from "@/components/ResearchHistory";

type ServerConversation = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: Array<{ id: string; role: string; content: string }>;
};

export const Route = createFileRoute("/history")({
  component: HistoryPage,
});

function HistoryPage() {
  const navigate = useNavigate();
  const { user, authFetch } = useAuth();
  const { sessions: localSessions, deleteSession, clearHistory } = useResearchHistory();

  const [serverConvs, setServerConvs] = useState<ServerConversation[]>([]);
  const [loadingServer, setLoadingServer] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [scopeFilter, setScopeFilter] = useState<"all" | "account" | "local">("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const loadServerConversations = useCallback(async () => {
    if (!user) {
      setServerConvs([]);
      return;
    }
    setLoadingServer(true);
    setServerError(null);
    try {
      const res = await authFetch("/api/conversations/");
      if (!res.ok) throw new Error("Unable to load account conversation history.");
      const data = (await res.json()) as { conversations: ServerConversation[] };
      setServerConvs(data.conversations ?? []);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Failed to load history.");
    } finally {
      setLoadingServer(false);
    }
  }, [user, authFetch]);

  useEffect(() => {
    void loadServerConversations();
  }, [loadServerConversations]);

  const handleRename = async (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed.length < 2) return;
    const res = await authFetch(`/api/conversations/${encodeURIComponent(id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: trimmed }),
    });
    if (res.ok) {
      setServerConvs((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, title: trimmed, updatedAt: new Date().toISOString() } : c,
        ),
      );
      setEditingId(null);
    }
  };

  const handleDeleteServer = async (id: string) => {
    const res = await authFetch(`/api/conversations/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setServerConvs((prev) => prev.filter((c) => c.id !== id));
      setConfirmDeleteId(null);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredServer = useMemo(() => {
    if (scopeFilter === "local") return [];
    return serverConvs.filter((c) => {
      if (!normalizedQuery) return true;
      return (
        c.title.toLowerCase().includes(normalizedQuery) ||
        c.messages.some((m) => m.content.toLowerCase().includes(normalizedQuery))
      );
    });
  }, [serverConvs, normalizedQuery, scopeFilter]);

  const filteredLocal = useMemo(() => {
    if (scopeFilter === "account") return [];
    return localSessions.filter((s) => {
      if (!normalizedQuery) return true;
      return (
        s.question.toLowerCase().includes(normalizedQuery) ||
        s.answer.topic.toLowerCase().includes(normalizedQuery) ||
        s.answer.summary.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [localSessions, normalizedQuery, scopeFilter]);

  const totalShown = filteredServer.length + filteredLocal.length;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="rule-label">Conversation archive</p>
          <h1 className="mt-1 font-display text-3xl text-foreground">Research History</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Search, reopen, rename, or delete saved research conversations.
            {!user ? " Sign in to save and manage multi-turn account conversations." : ""}
          </p>
        </div>
        <Link
          to="/assistant"
          className="inline-flex shrink-0 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          New conversation
        </Link>
      </div>

      {/* Search and filter controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3 top-3 size-4 text-muted-foreground"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations by keyword, topic, or question…"
            aria-label="Search conversation history"
            className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          />
        </div>
        <select
          aria-label="Filter history origin"
          value={scopeFilter}
          onChange={(e) => setScopeFilter(e.target.value as "all" | "account" | "local")}
          className="h-10 rounded-lg border border-input bg-background px-3 text-sm text-foreground"
        >
          <option value="all">All saved ({serverConvs.length + localSessions.length})</option>
          <option value="account">Account ({serverConvs.length})</option>
          <option value="local">Local browser ({localSessions.length})</option>
        </select>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/40 bg-card p-4 text-sm text-foreground"
        >
          {serverError}
        </div>
      ) : null}

      {loadingServer ? (
        <div className="space-y-3" aria-busy="true">
          {[0, 1].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl border border-border bg-card" />
          ))}
        </div>
      ) : null}

      {/* Account Conversations */}
      {filteredServer.length > 0 ? (
        <section className="space-y-3">
          <h2 className="rule-label">Account conversations ({filteredServer.length})</h2>
          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {filteredServer.map((conv) => (
              <div
                key={conv.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  {editingId === conv.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") void handleRename(conv.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                        className="h-8 flex-1 rounded-md border border-input bg-background px-2.5 text-sm text-foreground"
                        autoFocus
                      />
                      <button
                        type="button"
                        aria-label="Save title"
                        onClick={() => void handleRename(conv.id)}
                        className="inline-flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground"
                      >
                        <Check className="size-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Cancel rename"
                        onClick={() => setEditingId(null)}
                        className="inline-flex size-8 items-center justify-center rounded-md border border-border"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        void navigate({ to: "/assistant", search: { sessionId: conv.id } })
                      }
                      className="text-left"
                    >
                      <p className="font-medium text-foreground hover:text-primary">{conv.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Account · {conv.messages.length} message(s) · Updated{" "}
                        {new Date(conv.updatedAt).toLocaleString()}
                      </p>
                    </button>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    aria-label="Rename conversation"
                    onClick={() => {
                      setEditingId(conv.id);
                      setEditingTitle(conv.title);
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-surface"
                  >
                    <Pencil aria-hidden className="size-3.5" />
                    Rename
                  </button>
                  {confirmDeleteId === conv.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void handleDeleteServer(conv.id)}
                        className="rounded-md bg-destructive px-2.5 py-1.5 text-xs font-semibold text-destructive-foreground"
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-md border border-border px-2 py-1.5 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      aria-label="Delete conversation"
                      onClick={() => setConfirmDeleteId(conv.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 aria-hidden className="size-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Local Browser Sessions */}
      {filteredLocal.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="rule-label">Local browser history ({filteredLocal.length})</h2>
            <button
              type="button"
              onClick={clearHistory}
              className="text-xs text-muted-foreground hover:text-destructive"
            >
              Clear local history
            </button>
          </div>
          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
            {filteredLocal.map((session) => (
              <div
                key={session.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <button
                  type="button"
                  onClick={() =>
                    void navigate({ to: "/assistant", search: { q: session.question } })
                  }
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="font-medium text-foreground hover:text-primary">
                    {session.question}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Local browser · {session.answer.sources.length} source(s) ·{" "}
                    {new Date(session.createdAt).toLocaleString()}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => deleteSession(session.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-destructive"
                >
                  <Trash2 aria-hidden className="size-3.5" />
                  Delete
                </button>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {!loadingServer && totalShown === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
          <p className="font-display text-xl text-foreground">
            {normalizedQuery ? "No conversations match your search" : "No saved conversations yet"}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {normalizedQuery
              ? "Try a different keyword or clear the search filter."
              : "Start a conversation in the AI Assistant and click Save to keep it here."}
          </p>
        </div>
      ) : null}
    </div>
  );
}

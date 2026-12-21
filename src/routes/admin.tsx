import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, Play, RefreshCw, ShieldAlert, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useAuth, type AuthUser } from "@/components/AuthContext";
import type { RagEvalSummary } from "@/lib/rag/eval";

type AdminOverview = {
  health: {
    status: "ok" | "not_ready";
    service: string;
    ready: boolean;
    configuration: {
      gemini: "configured" | "missing" | "invalid";
      supabase: "configured" | "missing" | "invalid";
      rag: "configured" | "missing" | "invalid";
    };
  };
  storageMode: "supabase" | "memory";
  configuredProviders: string[];
  counts: {
    users: number;
    activeUsers: number;
    admins: number;
    conversations: number;
    documents: number;
    auditEvents: number;
  };
  users: AuthUser[];
  auditLogs: Array<{
    id: string;
    actorUserId: string | null;
    action: string;
    targetType: string | null;
    targetId: string | null;
    outcome: "success" | "failure";
    createdAt: string;
  }>;
};

export const Route = createFileRoute("/admin")({
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  const { user, authFetch } = useAuth();
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [evalSummary, setEvalSummary] = useState<RagEvalSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRunningEval, setIsRunningEval] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    if (!user || user.role !== "admin") return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await authFetch("/api/admin/overview");
      const data = (await res.json().catch(() => ({}))) as AdminOverview & { error?: string };
      if (!res.ok) throw new Error(data.error || "Unable to load administrator dashboard.");
      setOverview(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin overview.");
    } finally {
      setIsLoading(false);
    }
  }, [user, authFetch]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleUpdateUser = async (
    targetId: string,
    patch: { role?: AuthUser["role"]; isActive?: boolean },
  ) => {
    setError(null);
    const res = await authFetch(`/api/admin/users/${encodeURIComponent(targetId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = (await res.json().catch(() => ({}))) as { user?: AuthUser; error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to update user.");
      return;
    }
    void loadOverview();
  };

  const handleRunRagEval = async () => {
    setError(null);
    setIsRunningEval(true);
    try {
      const res = await authFetch("/api/admin/rag-eval", { method: "POST" });
      const data = (await res.json().catch(() => ({}))) as {
        summary?: RagEvalSummary;
        error?: string;
      };
      if (!res.ok || !data.summary) throw new Error(data.error || "Failed to run RAG evaluation.");
      setEvalSummary(data.summary);
      void loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : "RAG evaluation failed.");
    } finally {
      setIsRunningEval(false);
    }
  };

  if (!user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-2xl px-5 py-14 sm:px-8">
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <ShieldAlert aria-hidden className="mx-auto size-10 text-destructive" />
          <h1 className="mt-4 font-display text-2xl text-foreground">
            Administrator access required
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            This area is restricted to verified administrators. Sign in with an administrator
            account on the Account page.
          </p>
          <Link
            to="/account"
            className="mt-5 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Go to Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="rule-label">Role-protected administration</p>
          <h1 className="mt-1 font-display text-3xl text-foreground">Administrator Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Live server counts, configuration readiness, user management, audit events, and RAG
            pipeline benchmark.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadOverview()}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-surface disabled:opacity-60"
        >
          <RefreshCw aria-hidden className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/40 bg-card px-5 py-3.5 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      {overview ? (
        <>
          {/* Real Counts */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: "Total users", value: overview.counts.users },
              { label: "Active users", value: overview.counts.activeUsers },
              { label: "Conversations", value: overview.counts.conversations },
              { label: "Documents", value: overview.counts.documents },
              { label: "Audit events", value: overview.counts.auditEvents },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border border-border bg-card p-5">
                <p className="rule-label">{stat.label}</p>
                <p className="mt-2 font-display text-3xl text-foreground">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Configuration & Health */}
          <section className="rounded-xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Activity aria-hidden className="size-4 text-primary" />
              <h2 className="font-display text-xl text-foreground">Service configuration status</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
              <div className="rounded-lg border border-border bg-surface p-3">
                <p className="font-semibold text-muted-foreground">Gemini API</p>
                <p className="mt-1 font-semibold text-foreground capitalize">
                  {overview.health.configuration.gemini}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-3">
                <p className="font-semibold text-muted-foreground">Supabase</p>
                <p className="mt-1 font-semibold text-foreground capitalize">
                  {overview.health.configuration.supabase}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-3">
                <p className="font-semibold text-muted-foreground">Vector RAG</p>
                <p className="mt-1 font-semibold text-foreground capitalize">
                  {overview.health.configuration.rag}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-surface p-3">
                <p className="font-semibold text-muted-foreground">Active data store</p>
                <p className="mt-1 font-semibold text-foreground">
                  {overview.storageMode === "supabase" ? "Supabase PostgreSQL" : "In-memory server"}
                </p>
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Active AI providers:{" "}
              {overview.configuredProviders.length > 0
                ? overview.configuredProviders.join(", ")
                : "None configured (offline curated fallback active)"}
            </p>
          </section>

          {/* User Management */}
          <section className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border px-5 py-4">
              <ShieldCheck aria-hidden className="size-4 text-primary" />
              <h2 className="font-display text-xl text-foreground">User management</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead className="bg-surface text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Email</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {overview.users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-5 py-3 font-medium text-foreground">{u.displayName}</td>
                      <td className="px-5 py-3 text-muted-foreground">{u.email}</td>
                      <td className="px-5 py-3">
                        <select
                          aria-label={`Role for ${u.email}`}
                          value={u.role}
                          onChange={(e) =>
                            void handleUpdateUser(u.id, {
                              role: e.target.value as AuthUser["role"],
                            })
                          }
                          className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                        >
                          <option value="user">user</option>
                          <option value="researcher">researcher</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-3 text-xs">
                        <span
                          className={`rounded-full px-2 py-0.5 font-semibold ${
                            u.isActive
                              ? "bg-accent text-accent-foreground"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {u.isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => void handleUpdateUser(u.id, { isActive: !u.isActive })}
                          className="rounded-md border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-surface"
                        >
                          {u.isActive ? "Deactivate" : "Reactivate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* RAG Evaluation Runner */}
          <section className="rounded-xl border border-border bg-card p-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl text-foreground">RAG retrieval evaluation</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Run the deterministic fixture suite verifying thresholds, metadata filtering,
                  duplicate removal, and source diversity.
                </p>
              </div>
              <button
                type="button"
                disabled={isRunningEval}
                onClick={() => void handleRunRagEval()}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                <Play aria-hidden className="size-3.5" />
                {isRunningEval ? "Running…" : "Run benchmark"}
              </button>
            </div>
            {evalSummary ? (
              <div className="space-y-3 border-t border-border pt-4">
                <p className="text-xs text-muted-foreground">{evalSummary.datasetNote}</p>
                <div className="grid gap-3 sm:grid-cols-4 text-xs">
                  <div className="rounded-lg border border-border bg-surface p-3">
                    <p className="text-muted-foreground">Avg Precision@K</p>
                    <p className="mt-1 font-display text-2xl text-foreground">
                      {evalSummary.avgPrecisionAtK}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-surface p-3">
                    <p className="text-muted-foreground">Avg Recall@K</p>
                    <p className="mt-1 font-display text-2xl text-foreground">
                      {evalSummary.avgRecallAtK}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-surface p-3">
                    <p className="text-muted-foreground">Avg MRR</p>
                    <p className="mt-1 font-display text-2xl text-foreground">
                      {evalSummary.avgMrr}
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-surface p-3">
                    <p className="text-muted-foreground">Avg Duplicate Rate</p>
                    <p className="mt-1 font-display text-2xl text-foreground">
                      {evalSummary.avgDuplicateRate}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}
          </section>

          {/* Audit Log */}
          <section className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="font-display text-xl text-foreground">Recent audit events</h2>
            </div>
            {overview.auditLogs.length === 0 ? (
              <p className="p-5 text-xs text-muted-foreground">No audit events recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                  <thead className="bg-surface uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th className="px-5 py-2.5">Timestamp</th>
                      <th className="px-5 py-2.5">Action</th>
                      <th className="px-5 py-2.5">Outcome</th>
                      <th className="px-5 py-2.5">Actor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {overview.auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="px-5 py-2.5 text-muted-foreground">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="px-5 py-2.5 font-mono text-foreground">{log.action}</td>
                        <td className="px-5 py-2.5">
                          <span
                            className={`rounded-full px-2 py-0.5 font-semibold ${
                              log.outcome === "success"
                                ? "bg-accent text-accent-foreground"
                                : "bg-destructive/15 text-destructive"
                            }`}
                          >
                            {log.outcome}
                          </span>
                        </td>
                        <td className="px-5 py-2.5 font-mono text-muted-foreground">
                          {log.actorUserId ?? "anonymous"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : isLoading ? (
        <div className="h-40 animate-pulse rounded-xl border border-border bg-card" />
      ) : null}
    </div>
  );
}

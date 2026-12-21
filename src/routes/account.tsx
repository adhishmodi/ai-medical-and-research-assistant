import { createFileRoute, Link } from "@tanstack/react-router";
import { Eye, EyeOff, LogOut, ShieldCheck, UserCircle } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/components/AuthContext";

export const Route = createFileRoute("/account")({
  component: AccountPage,
});

function AccountPage() {
  const { user, storageMode, bootstrap, login, register, claimAdmin, logout } = useAuth();
  const [mode, setMode] = useState<"login" | "register" | "admin-setup">("login");

  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [passcode, setPasscode] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setIsSubmitting(true);
    try {
      if (mode === "login") {
        await login(email, password);
        setPassword("");
        setNotice("Signed in successfully.");
      } else if (mode === "register") {
        await register(email, displayName, password);
        setPassword("");
        setNotice("Account created and signed in.");
      } else {
        await claimAdmin({
          email,
          displayName: displayName || "Administrator",
          password,
          ...(passcode ? { passcode } : {}),
        });
        setPassword("");
        setPasscode("");
        setNotice("Administrator account created and signed in.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const showAdminSetupTab = Boolean(
    bootstrap?.canClaimFirstAdmin || bootstrap?.envPasscodeConfigured,
  );

  if (user) {
    return (
      <div className="mx-auto max-w-2xl space-y-6 px-5 py-8 sm:px-8 sm:py-12">
        <div>
          <p className="rule-label">Account profile</p>
          <h1 className="mt-1 font-display text-3xl text-foreground">Your Account</h1>
        </div>

        <section className="rounded-xl border border-border bg-card p-6 space-y-5">
          <div className="flex items-start gap-4">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <UserCircle aria-hidden className="size-7" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-xl text-foreground">{user.displayName}</h2>
              <p className="text-sm text-muted-foreground break-all">{user.email}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-primary">
                  Role: {user.role}
                </span>
                <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs text-muted-foreground">
                  Storage:{" "}
                  {storageMode === "supabase" ? "Supabase PostgreSQL" : "In-memory server session"}
                </span>
              </div>
            </div>
          </div>

          {storageMode === "memory" ? (
            <div className="rounded-lg border border-notice-border bg-notice px-4 py-3 text-xs leading-relaxed text-notice-foreground">
              <strong>Storage notice:</strong> Supabase is not configured in this environment, so
              accounts, saved conversations, and uploaded documents live in server memory until
              restart. Configure <code>SUPABASE_URL</code> and <code>SUPABASE_SECRET_KEY</code> and
              apply the SQL migrations for durable storage.
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3 border-t border-border pt-4">
            {user.role === "admin" ? (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                <ShieldCheck aria-hidden className="size-4" />
                Open Admin Dashboard
              </Link>
            ) : null}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-surface"
            >
              <LogOut aria-hidden className="size-4" />
              Sign out
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-6 px-5 py-8 sm:px-8 sm:py-12">
      <div>
        <p className="rule-label">Authentication</p>
        <h1 className="mt-1 font-display text-3xl text-foreground">
          {mode === "login"
            ? "Sign in"
            : mode === "register"
              ? "Create account"
              : "Administrator setup"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sessions are verified on the server and kept strictly in browser memory. Passwords are
          hashed with per-user scrypt salts.
        </p>
      </div>

      <div className="flex rounded-lg border border-border bg-card p-1 text-xs font-semibold">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError(null);
          }}
          className={`flex-1 rounded-md py-2 transition-colors ${
            mode === "login"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError(null);
          }}
          className={`flex-1 rounded-md py-2 transition-colors ${
            mode === "register"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Register
        </button>
        {showAdminSetupTab ? (
          <button
            type="button"
            onClick={() => {
              setMode("admin-setup");
              setError(null);
            }}
            className={`flex-1 rounded-md py-2 transition-colors ${
              mode === "admin-setup"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Admin setup
          </button>
        ) : null}
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-border bg-card p-6 space-y-4"
      >
        {mode === "admin-setup" ? (
          <p className="rounded-lg border border-notice-border bg-notice px-3.5 py-2.5 text-xs leading-relaxed text-notice-foreground">
            {bootstrap?.envPasscodeConfigured
              ? "Enter the configured server administrator bootstrap passcode to create an admin account."
              : "No administrator account exists yet. Create the first admin account now; this one-time setup locks immediately afterward."}
          </p>
        ) : null}

        {mode !== "login" ? (
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-foreground">Display name</span>
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={mode === "admin-setup" ? "System Administrator" : "Dr. / Student Name"}
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          </label>
        ) : null}

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-foreground">Email address</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@institution.edu"
            className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          />
        </label>

        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-foreground">Password</span>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="h-10 w-full rounded-lg border border-input bg-background pl-3 pr-10 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </label>

        {mode === "admin-setup" && bootstrap?.envPasscodeConfigured ? (
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-foreground">Bootstrap passcode</span>
            <input
              type="password"
              required
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Server ADMIN_BOOTSTRAP_PASSCODE"
              className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          </label>
        ) : null}

        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}

        {notice ? (
          <p role="status" className="text-sm text-primary">
            {notice}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-10 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {isSubmitting
            ? "Please wait…"
            : mode === "login"
              ? "Sign in"
              : mode === "register"
                ? "Create account"
                : "Claim administrator account"}
        </button>
      </form>
    </div>
  );
}

import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  FileText,
  History,
  Home,
  Menu,
  MessageSquareText,
  ShieldCheck,
  UserCircle,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { useAuth } from "./AuthContext";
import { ThemeToggle } from "./ThemeToggle";

type NavItem = {
  to: "/" | "/assistant" | "/evidence" | "/history" | "/documents" | "/account" | "/admin";
  label: string;
  icon: typeof Home;
  adminOnly?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Home", icon: Home },
  { to: "/assistant", label: "AI Assistant", icon: MessageSquareText },
  { to: "/evidence", label: "Evidence Explorer", icon: BookOpen },
  { to: "/history", label: "History", icon: History },
  { to: "/documents", label: "Documents", icon: FileText },
  { to: "/account", label: "Account", icon: UserCircle },
  { to: "/admin", label: "Admin", icon: ShieldCheck, adminOnly: true },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const visibleNav = NAV_ITEMS.filter((item) => !item.adminOnly || user?.role === "admin");

  const isActive = (to: NavItem["to"]) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);

  const renderLinks = (onNavigate?: () => void) => (
    <nav aria-label="Primary navigation" className="space-y-1">
      {visibleNav.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
              active
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-surface hover:text-foreground"
            }`}
          >
            <Icon aria-hidden className="size-4 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-r lg:border-border lg:bg-card print:hidden">
        <div className="flex items-center gap-3 border-b border-border px-5 py-5">
          <img
            src="/medresearch-logo.jpg"
            alt="AI Medical & Research Assistant logo"
            referrerPolicy="no-referrer"
            className="size-9 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold leading-tight text-foreground">
              MedResearch AI
            </p>
            <p className="truncate text-[11px] text-muted-foreground">Educational Research</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">{renderLinks()}</div>

        <div className="border-t border-border p-4 space-y-3">
          <ThemeToggle />
          {user ? (
            <div className="rounded-lg border border-border bg-surface p-3">
              <p className="truncate text-xs font-semibold text-foreground">{user.displayName}</p>
              <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <span className="rounded border border-border bg-background px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                  {user.role}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="text-xs font-medium text-muted-foreground hover:text-destructive"
                >
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <Link
              to="/account"
              className="flex w-full items-center justify-center rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-accent"
            >
              Sign in / Register
            </Link>
          )}
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Educational use only. Not a diagnosis or substitute for professional medical advice.
          </p>
        </div>
      </aside>

      {/* Mobile & tablet top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card/95 px-4 py-3 backdrop-blur lg:hidden print:hidden">
        <Link to="/" className="flex items-center gap-2.5">
          <img
            src="/medresearch-logo.jpg"
            alt="AI Medical & Research Assistant logo"
            referrerPolicy="no-referrer"
            className="size-8 shrink-0 rounded-md object-cover"
          />
          <span className="font-display text-base font-semibold text-foreground">
            MedResearch AI
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            to="/assistant"
            className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
          >
            Ask
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-foreground hover:bg-surface"
          >
            <Menu className="size-5" />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-foreground/30 backdrop-blur-[1px]"
          />
          <div className="relative flex h-full w-72 max-w-[82vw] flex-col border-r border-border bg-card shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-4 py-4">
              <span className="font-display text-base font-semibold text-foreground">
                Navigation
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="inline-flex size-8 items-center justify-center rounded-md border border-border text-foreground hover:bg-surface"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              {renderLinks(() => setMobileOpen(false))}
            </div>
            <div className="space-y-3 border-t border-border p-4">
              <ThemeToggle />
              {user ? (
                <div className="space-y-2">
                  <p className="truncate text-xs font-semibold text-foreground">
                    {user.displayName} ({user.role})
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="w-full rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-surface"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <Link
                  to="/account"
                  onClick={() => setMobileOpen(false)}
                  className="flex w-full items-center justify-center rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
                >
                  Sign in / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex-1">{children}</div>
        <footer className="border-t border-border bg-card/50 print:hidden">
          <div className="mx-auto max-w-5xl px-5 py-6 text-xs leading-relaxed text-muted-foreground sm:px-8">
            <strong className="font-semibold text-foreground">Educational use only:</strong>{" "}
            Responses are generated by an AI model using retrieved reference material where
            available. This platform does not diagnose conditions, prescribe treatment, or replace a
            qualified healthcare professional. For urgent symptoms, contact local emergency
            services.
          </div>
        </footer>
      </div>
    </div>
  );
}

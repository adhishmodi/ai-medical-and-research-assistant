import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type AuthUser = {
  id: string;
  email: string;
  displayName: string;
  role: "user" | "researcher" | "admin";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type BootstrapStatus = {
  hasAdmin: boolean;
  envPasscodeConfigured: boolean;
  canClaimFirstAdmin: boolean;
};

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  storageMode: "supabase" | "memory" | null;
  bootstrap: BootstrapStatus | null;
  isInitializing: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, displayName: string, password: string) => Promise<void>;
  claimAdmin: (input: {
    email: string;
    displayName: string;
    password: string;
    passcode?: string;
  }) => Promise<void>;
  logout: () => void;
  refreshSession: () => Promise<void>;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

// Auth tokens are intentionally held ONLY in React memory (never localStorage/sessionStorage).
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [storageMode, setStorageMode] = useState<"supabase" | "memory" | null>(null);
  const [bootstrap, setBootstrap] = useState<BootstrapStatus | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const authFetch = useCallback(
    (input: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers);
      if (token) headers.set("Authorization", `Bearer ${token}`);
      return fetch(input, { ...init, headers });
    },
    [token],
  );

  const refreshSession = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch("/api/auth/me", { headers });
      if (!res.ok) return;
      const data = (await res.json()) as {
        user: AuthUser | null;
        storageMode: "supabase" | "memory";
        bootstrap: BootstrapStatus;
      };
      setUser(data.user);
      setStorageMode(data.storageMode);
      setBootstrap(data.bootstrap);
      if (!data.user && token) setToken(null);
    } catch {
      // Keep UI functional offline
    } finally {
      setIsInitializing(false);
    }
  }, [token]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      token?: string;
      user?: AuthUser;
      storageMode?: "supabase" | "memory";
    };
    if (!res.ok || !data.token || !data.user) {
      throw new Error(data.error || "Unable to sign in.");
    }
    setToken(data.token);
    setUser(data.user);
    if (data.storageMode) setStorageMode(data.storageMode);
  }, []);

  const register = useCallback(async (email: string, displayName: string, password: string) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, displayName, password }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      token?: string;
      user?: AuthUser;
      storageMode?: "supabase" | "memory";
    };
    if (!res.ok || !data.token || !data.user) {
      throw new Error(data.error || "Unable to create account.");
    }
    setToken(data.token);
    setUser(data.user);
    if (data.storageMode) setStorageMode(data.storageMode);
  }, []);

  const claimAdmin = useCallback(
    async (input: { email: string; displayName: string; password: string; passcode?: string }) => {
      const res = await fetch("/api/auth/claim-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        token?: string;
        user?: AuthUser;
        storageMode?: "supabase" | "memory";
      };
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.error || "Unable to complete administrator setup.");
      }
      setToken(data.token);
      setUser(data.user);
      if (data.storageMode) setStorageMode(data.storageMode);
    },
    [],
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        storageMode,
        bootstrap,
        isInitializing,
        login,
        register,
        claimAdmin,
        logout,
        refreshSession,
        authFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider.");
  return ctx;
}

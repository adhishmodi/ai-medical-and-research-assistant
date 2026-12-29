import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  applyThemeToDocument,
  persistTheme,
  readStoredTheme,
  ThemeContext,
  type ResolvedTheme,
  type ThemeMode,
} from "@/lib/theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");

  // Sync with saved preference on client mount
  useEffect(() => {
    const stored = readStoredTheme();
    setModeState(stored);
    setResolvedTheme(applyThemeToDocument(stored));
  }, []);

  // React to OS theme changes when set to "system"
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      if (mode === "system") {
        setResolvedTheme(applyThemeToDocument("system"));
      }
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [mode]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    persistTheme(next);
    setResolvedTheme(applyThemeToDocument(next));
  }, []);

  return (
    <ThemeContext.Provider value={{ mode, resolvedTheme, setMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

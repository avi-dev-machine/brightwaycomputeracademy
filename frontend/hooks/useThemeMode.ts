"use client";

import { useCallback, useEffect, useState } from "react";

export type ThemeMode = "dark" | "light";

/**
 * Persistent dark/light theme hook for public institutional surfaces.
 * - Reads `data-theme` set by the synchronous pre-hydration script in `layout.tsx`
 * - Persists user choice in `localStorage("bw_theme")`
 * - Syncs across all components via custom `bw-theme-change` event
 */
export function useThemeMode() {
  const [theme, setTheme] = useState<ThemeMode>("dark");

  useEffect(() => {
    const currentAttr = document.documentElement.getAttribute("data-theme");
    if (currentAttr === "light" || currentAttr === "dark") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTheme(currentAttr);
    }

    const onSync = () => {
      const updated = document.documentElement.getAttribute("data-theme");
      if (updated === "light" || updated === "dark") {
        setTheme(updated);
      }
    };

    window.addEventListener("bw-theme-change", onSync);
    return () => window.removeEventListener("bw-theme-change", onSync);
  }, []);

  const toggleTheme = useCallback(() => {
    const current =
      document.documentElement.getAttribute("data-theme") === "light"
        ? "light"
        : "dark";
    const next: ThemeMode = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("bw_theme", next);
    } catch {
      // Ignore storage errors in private mode
    }
    setTheme(next);
    window.dispatchEvent(new Event("bw-theme-change"));
  }, []);

  return { theme, isDark: theme === "dark", toggleTheme };
}

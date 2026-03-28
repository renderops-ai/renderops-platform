"use client";

import { createContext, useContext, useEffect, useState } from "react";

export type Theme = "dark" | "light" | "default";

const STORAGE_KEY = "renderops-theme";
const DEFAULT_THEME: Theme = "default";

const ThemeContext = createContext<{
  theme: Theme;
  setTheme: (t: Theme) => void;
}>({ theme: DEFAULT_THEME, setTheme: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(DEFAULT_THEME);

  // On mount, read from localStorage and apply to <html>
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const valid: Theme[] = ["dark", "light", "default"];
    const resolved: Theme = valid.includes(stored as Theme) ? (stored as Theme) : DEFAULT_THEME;
    if (!valid.includes(stored as Theme)) localStorage.removeItem(STORAGE_KEY);
    setThemeState(resolved);
    if (resolved === "default") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", resolved);
    }
  }, []);

  function setTheme(t: Theme) {
    setThemeState(t);
    localStorage.setItem(STORAGE_KEY, t);
    if (t === "default") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", t);
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

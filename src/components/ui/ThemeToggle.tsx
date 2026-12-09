"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "daffodil-theme-v2";
const THEME_EVENT = "daffodil-theme-v2-change";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getSnapshot(): boolean {
  const isLight = localStorage.getItem(STORAGE_KEY) === "light";
  const theme = isLight ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", theme);
  return !isLight;
}

function getServerSnapshot(): boolean {
  return true;
}

export function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function toggleTheme() {
    const next = isDark ? "light" : "dark";
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.setAttribute("data-theme", next);
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? "Switch to Travertine Daylight" : "Switch to Nocturne"}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-border bg-surface/85 hover:border-gold/60 text-xs font-mono uppercase tracking-[0.16em] text-muted hover:text-ink transition-colors cursor-pointer"
    >
      {isDark ? (
        <>
          <Sun className="w-4 h-4 text-gold" />
          <span className="hidden sm:inline">Daylight</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-gold" />
          <span className="hidden sm:inline">Nocturne</span>
        </>
      )}
    </button>
  );
}

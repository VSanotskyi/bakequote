"use client";

import { useSyncExternalStore } from "react";
import { Moon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { darkQuery, themeEvent, themeKey } from "./theme-preference";

function isDark() {
  const theme = document.documentElement.dataset.theme;
  return theme ? theme === "dark" : window.matchMedia(darkQuery).matches;
}

function subscribe(callback: () => void) {
  const query = window.matchMedia(darkQuery);
  query.addEventListener("change", callback);
  window.addEventListener(themeEvent, callback);
  return () => {
    query.removeEventListener("change", callback);
    window.removeEventListener(themeEvent, callback);
  };
}

export function ThemeToggle({ label }: { label: string }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  return (
    <Button
      type="button"
      variant="outline"
      aria-label={label}
      aria-pressed={dark}
      title={label}
      onClick={() => {
        const next = isDark() ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        try {
          localStorage.setItem(themeKey, next);
        } catch {
          // The control still works on this page if storage is unavailable.
        }
        window.dispatchEvent(new Event(themeEvent));
      }}
    >
      <Moon aria-hidden="true" />
    </Button>
  );
}

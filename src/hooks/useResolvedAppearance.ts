"use client";

import { useEffect, useState } from "react";
import type { ResolvedAppearance, ThemeAppearance } from "@/types/pomodoro";

/**
 * Resolves "auto" to the live OS color scheme via prefers-color-scheme,
 * updating automatically whenever the system theme changes.
 */
export function useResolvedAppearance(
  appearance: ThemeAppearance
): ResolvedAppearance {
  const [systemTheme, setSystemTheme] = useState<ResolvedAppearance>("dark");

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");
    const sync = () => {
      setSystemTheme(mediaQuery.matches ? "light" : "dark");
    };
    sync();

    mediaQuery.addEventListener("change", sync);
    return () => mediaQuery.removeEventListener("change", sync);
  }, []);

  if (appearance === "auto") {
    return systemTheme;
  }
  return appearance;
}

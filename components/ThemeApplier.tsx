"use client";

import { useQuery } from "convex/react";
import { useEffect } from "react";
import { api } from "@/convex/_generated/api";
import { THEMES } from "@/convex/cosmetics";
import { useSessionToken } from "@/lib/session";

const KEY = "startfit_theme";

export function applyTheme(id: string) {
  const t = THEMES[id] ?? THEMES.mint;
  const root = document.documentElement.style;
  root.setProperty("--accent", t.accent);
  root.setProperty("--accent-ink", t.accentInk);
  root.setProperty("--accent-glow", t.glow);
  try {
    localStorage.setItem(KEY, id);
  } catch {}
}

/** Setzt die freigeschaltete App-Farbe des Nutzers global. */
export default function ThemeApplier() {
  const token = useSessionToken();
  const me = useQuery(api.social.me, token ? { token } : "skip");

  // Sofort die zuletzt genutzte Farbe übernehmen (kein Aufblitzen)
  useEffect(() => {
    try {
      const cached = localStorage.getItem(KEY);
      if (cached) applyTheme(cached);
    } catch {}
  }, []);

  useEffect(() => {
    if (token === null) applyTheme("mint");
    else if (me?.equipped?.theme) applyTheme(me.equipped.theme);
  }, [token, me]);

  return null;
}

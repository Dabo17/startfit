"use client";

import { useQuery } from "convex/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api } from "@/convex/_generated/api";
import { computeStats } from "@/convex/gamification";
import {
  Achievement,
  Item,
  computeAchievements,
  itemKey,
  normalizeEquipped,
  unlockedItems,
} from "@/convex/cosmetics";
import { useSessionToken } from "./session";

/** Bündelt alles, was das Spiel braucht: Buddy, Stats, Erfolge, Freischaltungen. */
export function useGame() {
  const token = useSessionToken();
  const args = token ? { token } : "skip";
  const buddy = useQuery(api.social.me, args);
  const workouts = useQuery(api.workouts.list, args);
  const profile = useQuery(api.profiles.get, args);
  const friends = useQuery(api.social.friends, args);
  const loading = buddy === undefined || workouts === undefined || profile === undefined || friends === undefined;

  const derived = useMemo(() => {
    const w = workouts ?? [];
    const stats = computeStats(w, profile?.daysPerWeek ?? 3);
    const friendCount = friends ? Math.max(0, friends.board.length - 1) : 0;
    const achievements = computeAchievements({ stats, workouts: w, friends: friendCount });
    const unlocked = unlockedItems(stats.level, achievements);
    return { stats, achievements, unlocked, friendCount };
  }, [workouts, profile, friends]);

  return {
    token,
    loading,
    buddy,
    workouts: workouts ?? [],
    profile,
    equipped: normalizeEquipped(buddy?.equipped),
    ...derived,
  };
}

type Seen = { items: string[]; achievements: string[]; level: number };

/**
 * Erkennt neu freigeschaltete Items, Erfolge und Level-Ups seit dem letzten Besuch.
 * Beim allerersten Laden wird der aktuelle Stand still als "gesehen" gespeichert.
 */
export function useNewUnlocks(
  ownerKey: string | undefined,
  level: number,
  achievements: Achievement[],
  unlocked: Item[],
  ready: boolean,
) {
  const storageKey = ownerKey ? `startfit_seen_${ownerKey}` : null;
  const [seen, setSeen] = useState<Seen | null>(null);

  useEffect(() => {
    if (!storageKey || !ready) return;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        setSeen(JSON.parse(raw));
        return;
      }
    } catch {}
    const initial: Seen = {
      items: unlocked.map(itemKey),
      achievements: achievements.filter((a) => a.done).map((a) => a.id),
      level,
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(initial));
    } catch {}
    setSeen(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, ready]);

  const newItems = seen ? unlocked.filter((i) => !seen.items.includes(itemKey(i))) : [];
  const newAchievements = seen ? achievements.filter((a) => a.done && !seen.achievements.includes(a.id)) : [];
  const levelUp = seen && level > seen.level ? level : null;

  const markSeen = useCallback(() => {
    if (!storageKey) return;
    const next: Seen = {
      items: unlocked.map(itemKey),
      achievements: achievements.filter((a) => a.done).map((a) => a.id),
      level,
    };
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
    setSeen(next);
  }, [storageKey, unlocked, achievements, level]);

  /** Items, die neu sind, aber noch nicht in der Garderobe angesehen wurden */
  const unseenItemKeys = new Set(newItems.map(itemKey));

  return { newItems, newAchievements, levelUp, markSeen, unseenItemKeys, hasNews: newItems.length + newAchievements.length > 0 || !!levelUp };
}

// Freischaltbare Ausrüstung für den Buddy und Erfolge.
// Reines TypeScript – läuft im Browser und in Convex.
import { Stats, WorkoutLike } from "./gamification";

export type Slot = "head" | "top" | "shoes" | "accessory" | "stage" | "theme";

export type Equipped = Record<Slot, string>;

export const DEFAULT_EQUIPPED: Equipped = {
  head: "none",
  top: "tee",
  shoes: "standard",
  accessory: "none",
  stage: "studio",
  theme: "mint",
};

export type Unlock = { level: number } | { achievement: AchievementId } | { free: true };

export type Item = {
  id: string;
  slot: Slot;
  name: string;
  unlock: Unlock;
};

export const SLOT_LABELS: Record<Slot, string> = {
  head: "Kopf",
  top: "Outfit",
  shoes: "Schuhe",
  accessory: "Extras",
  stage: "Bühne",
  theme: "App-Farbe",
};

export const ITEMS: Item[] = [
  { id: "none", slot: "head", name: "Ohne", unlock: { free: true } },
  { id: "stirnband", slot: "head", name: "Stirnband", unlock: { level: 2 } },
  { id: "cap", slot: "head", name: "Basecap", unlock: { achievement: "erstes_training" } },
  { id: "beanie", slot: "head", name: "Mütze", unlock: { level: 4 } },
  { id: "kopfhoerer", slot: "head", name: "Kopfhörer", unlock: { achievement: "nachteule" } },
  { id: "krone", slot: "head", name: "Krone", unlock: { level: 7 } },

  { id: "tee", slot: "top", name: "Standard-Panel", unlock: { free: true } },
  { id: "tank", slot: "top", name: "Kompressions-Shirt", unlock: { level: 3 } },
  { id: "hoodie", slot: "top", name: "Hoodie", unlock: { achievement: "zehn_trainings" } },
  { id: "trikot", slot: "top", name: "Team-Trikot", unlock: { achievement: "erster_freund" } },
  { id: "goldanzug", slot: "top", name: "Gold-Panzerung", unlock: { level: 6 } },

  { id: "standard", slot: "shoes", name: "Sneaker", unlock: { free: true } },
  { id: "neon", slot: "shoes", name: "Neon-Sneaker", unlock: { level: 4 } },
  { id: "goldschuh", slot: "shoes", name: "Gold-Sneaker", unlock: { achievement: "serie_4" } },

  { id: "none", slot: "accessory", name: "Ohne", unlock: { free: true } },
  { id: "schweissbaender", slot: "accessory", name: "Schweißbänder", unlock: { level: 3 } },
  { id: "sonnenbrille", slot: "accessory", name: "Shades", unlock: { achievement: "wochenziel" } },
  { id: "hantel", slot: "accessory", name: "Kurzhantel", unlock: { level: 5 } },
  { id: "medaille", slot: "accessory", name: "Medaille", unlock: { achievement: "zwanzig_trainings" } },

  { id: "studio", slot: "stage", name: "Studio", unlock: { free: true } },
  { id: "park", slot: "stage", name: "Park", unlock: { level: 2 } },
  { id: "strand", slot: "stage", name: "Strand", unlock: { achievement: "drei_trainings" } },
  { id: "neongym", slot: "stage", name: "Neon-Gym", unlock: { level: 4 } },
  { id: "weltall", slot: "stage", name: "Weltall", unlock: { level: 6 } },

  { id: "mint", slot: "theme", name: "Mint", unlock: { free: true } },
  { id: "volt", slot: "theme", name: "Volt", unlock: { level: 3 } },
  { id: "koralle", slot: "theme", name: "Koralle", unlock: { achievement: "serie_2" } },
  { id: "eis", slot: "theme", name: "Eis", unlock: { achievement: "fruehaufsteher" } },
  { id: "lavendel", slot: "theme", name: "Lavendel", unlock: { level: 5 } },
];

export const THEMES: Record<string, { accent: string; accentInk: string; glow: string }> = {
  mint: { accent: "#3DF2B0", accentInk: "#0B2A22", glow: "61, 242, 176" },
  volt: { accent: "#FFE14D", accentInk: "#2E2600", glow: "255, 225, 77" },
  koralle: { accent: "#FF7A5C", accentInk: "#3A120A", glow: "255, 122, 92" },
  eis: { accent: "#7FD8FF", accentInk: "#062A3A", glow: "127, 216, 255" },
  lavendel: { accent: "#B9A6FF", accentInk: "#1F1450", glow: "185, 166, 255" },
};

export type AchievementId =
  | "erstes_training"
  | "drei_trainings"
  | "zehn_trainings"
  | "zwanzig_trainings"
  | "wochenziel"
  | "serie_2"
  | "serie_4"
  | "fruehaufsteher"
  | "nachteule"
  | "check_in"
  | "erster_freund";

export type Achievement = {
  id: AchievementId;
  title: string;
  description: string;
  icon: string;
  done: boolean;
  current: number;
  target: number;
};

export type AchievementInput = {
  stats: Stats;
  workouts: WorkoutLike[];
  friends: number;
};

export function computeAchievements({ stats, workouts, friends }: AchievementInput): Achievement[] {
  const hours = workouts.map((w) => new Date(w.completedAt).getHours());
  const early = hours.filter((h) => h < 8).length;
  const late = hours.filter((h) => h >= 20).length;
  const checkIns = workouts.filter((w) => !!w.feedback).length;
  const n = stats.totalWorkouts;
  const a = (id: AchievementId, title: string, description: string, icon: string, current: number, target: number): Achievement => ({
    id,
    title,
    description,
    icon,
    current: Math.min(current, target),
    target,
    done: current >= target,
  });
  return [
    a("erstes_training", "Der erste Schritt", "Schließe dein erstes Training ab.", "👟", n, 1),
    a("drei_trainings", "Warm geworden", "Schließe 3 Trainings ab.", "🔥", n, 3),
    a("wochenziel", "Wochenziel geknackt", "Erreiche einmal dein Wochenziel.", "🎯", stats.goalWeeks, 1),
    a("check_in", "Ehrliches Feedback", "Gib 3-mal nach dem Training an, wie es war.", "💬", checkIns, 3),
    a("erster_freund", "Trainingspartner", "Füge deinen ersten Freund hinzu.", "🤝", friends, 1),
    a("serie_2", "Dranbleiber", "Erreiche dein Wochenziel 2 Wochen in Folge.", "📆", stats.bestStreak, 2),
    a("fruehaufsteher", "Frühaufsteher", "Trainiere einmal vor 8 Uhr.", "🌅", early, 1),
    a("nachteule", "Nachteule", "Trainiere einmal nach 20 Uhr.", "🌙", late, 1),
    a("zehn_trainings", "Zweistellig", "Schließe 10 Trainings ab.", "💪", n, 10),
    a("serie_4", "Ein Monat stark", "Erreiche dein Wochenziel 4 Wochen in Folge.", "🏅", stats.bestStreak, 4),
    a("zwanzig_trainings", "Gewohnheit", "Schließe 20 Trainings ab.", "🏆", n, 20),
  ];
}

export function isUnlocked(item: Item, level: number, done: Set<string>): boolean {
  if ("free" in item.unlock) return true;
  if ("level" in item.unlock) return level >= item.unlock.level;
  return done.has(item.unlock.achievement);
}

export function requirementText(item: Item, achievements: Achievement[]): string {
  if ("free" in item.unlock) return "Von Anfang an";
  if ("level" in item.unlock) return `Ab Level ${item.unlock.level}`;
  const id = item.unlock.achievement;
  const ach = achievements.find((x) => x.id === id);
  return ach ? `Erfolg „${ach.title}“` : "Erfolg";
}

/** Schlüssel für "schon gesehen"-Listen: slot:id */
export function itemKey(item: Item) {
  return `${item.slot}:${item.id}`;
}

export function unlockedItems(level: number, achievements: Achievement[]): Item[] {
  const done = new Set(achievements.filter((a) => a.done).map((a) => a.id as string));
  return ITEMS.filter((i) => !("free" in i.unlock) && isUnlocked(i, level, done));
}

export function normalizeEquipped(e: Partial<Equipped> | null | undefined): Equipped {
  return { ...DEFAULT_EQUIPPED, ...(e ?? {}) };
}

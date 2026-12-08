import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { planDay } from "./schema";
import { ownerOrNull } from "./session";
import { EXERCISE_BY_ID } from "./exercises";
import { estimateDayMinutes } from "./planLogic";

export const current = query({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const owner = await ownerOrNull(ctx, token);
    if (!owner) return null;
    return await ctx.db
      .query("plans")
      .withIndex("by_device", (q) => q.eq("deviceId", owner))
      .order("desc")
      .first();
  },
});

export const savePlan = internalMutation({
  args: {
    deviceId: v.string(),
    source: v.string(),
    summary: v.string(),
    notes: v.array(v.string()),
    days: v.array(planDay),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("plans", { ...args, createdAt: Date.now() });
  },
});

const dayInput = v.object({
  title: v.string(),
  focus: v.optional(v.string()),
  exercises: v.array(
    v.object({
      exerciseId: v.string(),
      sets: v.number(),
      reps: v.string(),
      why: v.optional(v.string()),
    }),
  ),
});

/** Prüft und bereinigt Tage aus dem Editor. Gibt einen Fehlertext oder die sauberen Tage zurück. */
function sanitize(days: any[]): { error: string } | { days: any[] } {
  if (days.length < 1 || days.length > 7) return { error: "Ein Plan hat 1 bis 7 Trainingstage." };
  const out = [];
  for (let i = 0; i < days.length; i++) {
    const d = days[i];
    const title = String(d.title ?? "").trim().slice(0, 60) || `Tag ${i + 1}`;
    if (d.exercises.length === 0) return { error: `„${title}“ hat noch keine Übung.` };
    if (d.exercises.length > 20) return { error: `„${title}“ hat mehr als 20 Übungen.` };
    const exercises = [];
    for (const e of d.exercises) {
      const ex = EXERCISE_BY_ID[e.exerciseId];
      if (!ex) return { error: "Eine Übung ist nicht in der Übungsliste." };
      const sets = Math.max(1, Math.min(10, Math.round(Number(e.sets) || 1)));
      const reps = String(e.reps ?? "").trim().slice(0, 30) || "10–12 Wdh.";
      const why = String(e.why ?? "").trim().slice(0, 500) || ex.baseWhy;
      exercises.push({ exerciseId: ex.id, sets, reps, why });
    }
    const groups = [...new Set(exercises.map((e) => EXERCISE_BY_ID[e.exerciseId].muscles.split(/,| und /)[0].trim()))];
    out.push({
      title,
      focus: String(d.focus ?? "").trim().slice(0, 80) || groups.slice(0, 4).join(", "),
      estMinutes: estimateDayMinutes(exercises),
      exercises,
    });
  }
  return { days: out };
}

/** Aktuellen Plan bearbeiten (Übungen tauschen, hinzufügen, entfernen …). Verlauf bleibt erhalten. */
export const updatePlan = mutation({
  args: { token: v.string(), planId: v.id("plans"), name: v.optional(v.string()), days: v.array(dayInput) },
  handler: async (ctx, { token, planId, name, days }) => {
    const owner = await ownerOrNull(ctx, token);
    if (!owner) return { ok: false, message: "Bitte melde dich erneut an." };
    const plan = await ctx.db.get(planId);
    if (!plan || plan.deviceId !== owner) return { ok: false, message: "Plan nicht gefunden." };
    const res = sanitize(days);
    if ("error" in res) return { ok: false, message: res.error };
    await ctx.db.patch(planId, {
      days: res.days,
      edited: true,
      name: name?.trim().slice(0, 40) || plan.name,
    });
    return { ok: true };
  },
});

/** Eigenen Plan von Grund auf anlegen – er wird zum aktuellen Plan. */
export const createCustomPlan = mutation({
  args: { token: v.string(), name: v.string(), days: v.array(dayInput) },
  handler: async (ctx, { token, name, days }) => {
    const owner = await ownerOrNull(ctx, token);
    if (!owner) return { ok: false, message: "Bitte melde dich erneut an." };
    const res = sanitize(days);
    if ("error" in res) return { ok: false, message: res.error };
    const n = res.days.length;
    const planName = name.trim().slice(0, 40) || "Mein Plan";
    await ctx.db.insert("plans", {
      deviceId: owner,
      createdAt: Date.now(),
      source: "custom",
      name: planName,
      summary: `${planName}: ${n}× pro Woche, selbst zusammengestellt.`,
      notes: [],
      days: res.days,
    });
    return { ok: true };
  },
});

"use client";

import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { buildStandardPlan, weekdayLabel } from "@/convex/planLogic";
import PlanEditor, { EditDay } from "@/components/PlanEditor";
import { useSessionToken } from "@/lib/session";

type Start = "leer" | "vorlage";

export default function NewPlanPage() {
  const token = useSessionToken();
  const router = useRouter();
  const profile = useQuery(api.profiles.get, token ? { token } : "skip");
  const createPlan = useMutation(api.plans.createCustomPlan);
  const [days, setDays] = useState(3);
  const [start, setStart] = useState<Start>("leer");
  const [draft, setDraft] = useState<EditDay[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (profile === undefined) {
    return (
      <main className="shell no-nav">
        <div className="center-screen"><div className="spinner" aria-hidden /></div>
      </main>
    );
  }

  function begin() {
    if (start === "vorlage" && profile) {
      const plan = buildStandardPlan({ ...(profile as any), daysPerWeek: days });
      setDraft(plan.days.map((d) => ({ title: d.title, focus: d.focus, exercises: d.exercises })));
    } else {
      setDraft(Array.from({ length: days }, (_, i) => ({ title: weekdayLabel(days, i), exercises: [] })));
    }
  }

  async function save(name: string, d: EditDay[]) {
    setSaving(true);
    setError(null);
    try {
      const res: any = await createPlan({ token: token!, name: name || "Mein Plan", days: d });
      if (res.ok) router.push("/plan?gespeichert=1");
      else setError(res.message);
    } catch (e) {
      console.error(e);
      setError("Speichern hat nicht geklappt. Bitte prüfe deine Verbindung.");
    } finally {
      setSaving(false);
    }
  }

  if (draft) {
    return (
      <main className="shell no-nav">
        <h1>Eigener Plan</h1>
        <p className="muted">Stell deine Trainingstage zusammen. Gespeichert wird er dein aktueller Plan.</p>
        <PlanEditor
          initialDays={draft}
          initialName=""
          location={profile?.location as any}
          goal={profile?.goal as any}
          saving={saving}
          error={error}
          saveLabel="Plan speichern"
          onSave={save}
          onCancel={() => setDraft(null)}
        />
      </main>
    );
  }

  const pct = ((days - 1) / 6) * 100;
  return (
    <main className="shell no-nav">
      <div className="topbar">
        <button className="back" onClick={() => router.push("/plan")}>Zurück zum Plan</button>
      </div>
      <h1>Eigenen Plan erstellen</h1>
      <p className="muted">Du entscheidest, welche Übungen an welchem Tag drankommen.</p>

      <div className="slider-card">
        <div className="slider-head">
          <span className="slider-label">Trainingstage</span>
          <span className="slider-value">{days}×</span>
        </div>
        <input
          type="range"
          className="range"
          min={1}
          max={7}
          value={days}
          aria-label="Trainingstage pro Woche"
          style={{ ["--pct" as any]: `${pct}%` }}
          onChange={(e) => setDays(parseInt(e.target.value, 10))}
        />
        <div className="slider-ticks">
          {[1, 2, 3, 4, 5, 6, 7].map((d) => (
            <button key={d} className={d === days ? "on" : ""} onClick={() => setDays(d)}>{d}</button>
          ))}
        </div>
      </div>

      <span className="field-label">Startpunkt</span>
      <div className="options">
        <button className={`option ${start === "leer" ? "selected" : ""}`} onClick={() => setStart("leer")} role="radio" aria-checked={start === "leer"}>
          Leerer Plan
          <span className="sub">Du fügst jede Übung selbst hinzu.</span>
        </button>
        <button className={`option ${start === "vorlage" ? "selected" : ""}`} onClick={() => setStart("vorlage")} role="radio" aria-checked={start === "vorlage"} disabled={!profile}>
          Vorlage aus deinem Profil
          <span className="sub">Wir füllen die Tage passend zu Ziel, Ort und Plan-Art vor – du passt sie an.</span>
        </button>
      </div>

      <button className="btn" style={{ marginTop: 20 }} onClick={begin}>Weiter zum Editor</button>
      <p className="tiny" style={{ marginTop: 12 }}>
        Dein jetziger Plan bleibt im Verlauf erhalten. Einen automatischen Plan kannst du jederzeit unter „Profil“ neu erstellen lassen.
      </p>
    </main>
  );
}

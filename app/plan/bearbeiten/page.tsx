"use client";

import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import PlanEditor, { EditDay } from "@/components/PlanEditor";
import { useSessionToken } from "@/lib/session";

export default function EditPlanPage() {
  const token = useSessionToken();
  const router = useRouter();
  const plan = useQuery(api.plans.current, token ? { token } : "skip");
  const profile = useQuery(api.profiles.get, token ? { token } : "skip");
  const updatePlan = useMutation(api.plans.updatePlan);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (plan === undefined || profile === undefined) {
    return (
      <main className="shell no-nav">
        <div className="center-screen"><div className="spinner" aria-hidden /></div>
      </main>
    );
  }
  if (!plan) {
    return (
      <main className="shell no-nav">
        <h1>Noch kein Plan</h1>
        <p className="muted">Erstelle zuerst einen Plan, dann kannst du ihn hier anpassen.</p>
        <a className="btn" href="/plan/neu">Eigenen Plan erstellen</a>
      </main>
    );
  }

  async function save(name: string, days: EditDay[]) {
    setSaving(true);
    setError(null);
    try {
      const res: any = await updatePlan({ token: token!, planId: plan!._id, name, days });
      if (res.ok) router.push("/plan?gespeichert=1");
      else setError(res.message);
    } catch (e) {
      console.error(e);
      setError("Speichern hat nicht geklappt. Bitte prüfe deine Verbindung.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="shell no-nav">
      <h1>Plan bearbeiten</h1>
      <p className="muted">Tausche, ergänze oder entferne Übungen. Dein bisheriger Trainingsverlauf bleibt erhalten.</p>
      <PlanEditor
        initialDays={plan.days.map((d: any) => ({ title: d.title, focus: d.focus, exercises: d.exercises }))}
        initialName={plan.name ?? ""}
        location={profile?.location as any}
        goal={profile?.goal as any}
        saving={saving}
        error={error}
        saveLabel="Änderungen speichern"
        onSave={save}
        onCancel={() => router.push("/plan")}
      />
    </main>
  );
}

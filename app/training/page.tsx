"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { api } from "@/convex/_generated/api";
import { useSessionToken } from "@/lib/session";

/** Start-Button: springt direkt zum nächsten Training laut Plan. */
export default function NextTraining() {
  const token = useSessionToken();
  const router = useRouter();
  const plan = useQuery(api.plans.current, token ? { token } : "skip");
  const workouts = useQuery(api.workouts.list, token ? { token } : "skip");

  useEffect(() => {
    if (!plan || !workouts) return;
    const done = workouts.filter((w: any) => w.planId === plan._id).length;
    router.replace(`/training/${done % plan.days.length}`);
  }, [plan, workouts, router]);

  if (plan === null) {
    return (
      <main className="shell no-nav">
        <h1>Noch kein Plan</h1>
        <p className="muted">Erstelle zuerst einen Plan, dann startet dieser Button direkt dein nächstes Training.</p>
        <Link className="btn" href="/plan/neu">Plan erstellen</Link>
      </main>
    );
  }
  return (
    <main className="shell no-nav">
      <div className="center-screen"><div className="spinner" aria-hidden /></div>
    </main>
  );
}

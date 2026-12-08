"use client";

import Link from "next/link";
import { useAction, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/convex/_generated/api";
import { EXERCISE_BY_ID } from "@/convex/exercises";
import BottomNav from "@/components/BottomNav";
import BuddyAvatar from "@/components/BuddyAvatar";
import BuddyStage from "@/components/BuddyStage";
import { normalizeEquipped } from "@/convex/cosmetics";
import { computeStats, moodText } from "@/convex/gamification";
import { formatMinutes } from "@/convex/planLogic";
import Icon from "@/components/Icon";
import { GROUP_LABELS } from "@/components/ExercisePicker";
import { useSessionToken } from "@/lib/session";

export default function PlanPage() {
  const token = useSessionToken();
  const router = useRouter();
  const plan = useQuery(api.plans.current, token ? { token } : "skip");
  const workouts = useQuery(api.workouts.list, token ? { token } : "skip");
  const generatePlan = useAction(api.ai.generatePlan);
  const buddy = useQuery(api.social.me, token ? { token } : "skip");
  const profile = useQuery(api.profiles.get, token ? { token } : "skip");

  const [active, setActive] = useState<number | null>(null);
  const [openWhy, setOpenWhy] = useState<Record<string, boolean>>({});
  const [aiError, setAiError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("gespeichert")) {
      setSaved(true);
      window.history.replaceState(null, "", "/plan");
    }
  }, []);

  useEffect(() => {
    try {
      setAiError(sessionStorage.getItem("startfit_ai_error"));
    } catch {}
  }, []);

  useEffect(() => {
    if (plan === null) router.replace("/onboarding");
  }, [plan, router]);

  const doneInPlan = (workouts ?? []).filter((w: any) => plan && w.planId === plan._id);
  const nextIndex = plan ? doneInPlan.length % plan.days.length : 0;
  const dayIndex = active ?? nextIndex;

  async function retry() {
    if (!token) return;
    setRetrying(true);
    try {
      const res = await generatePlan({ token });
      setAiError(res?.aiError ?? null);
      try {
        if (res?.aiError) sessionStorage.setItem("startfit_ai_error", res.aiError);
        else sessionStorage.removeItem("startfit_ai_error");
      } catch {}
    } finally {
      setRetrying(false);
    }
  }

  if (!plan) {
    return (
      <main className="shell">
        <div className="center-screen"><div className="spinner" aria-hidden /></div>
        <BottomNav />
      </main>
    );
  }

  const day = plan.days[dayIndex];
  const doneThisWeek = (workouts ?? []).filter((w: any) => Date.now() - w.completedAt < 7 * 864e5).length;

  return (
    <main className="shell">
      <div className="row between" style={{ marginBottom: 2 }}>
        <span className="eyebrow">Dein Wochenplan</span>
        {plan.source === "custom" ? (
          <span className="badge xp">Eigener Plan</span>
        ) : plan.edited ? (
          <span className="badge xp">Angepasst</span>
        ) : plan.source === "ai" ? (
          <span className="badge"><Icon name="sparkle" size={13} /> KI-generiert</span>
        ) : (
          <span className="badge neutral">Standardplan</span>
        )}
      </div>
      <h1>{doneInPlan.length === 0 ? "Bereit für dein erstes Training?" : `Diese Woche ${doneThisWeek} von ${plan.days.length}`}</h1>
      <p className="muted">{plan.name ? <strong style={{ color: "var(--ink)" }}>{plan.name}. </strong> : null}{plan.summary}</p>

      {saved && <div className="banner info">Gespeichert. Dein Plan ist aktualisiert.</div>}

      <div className="plan-actions">
        <Link href="/plan/bearbeiten" className="btn secondary small" style={{ width: "100%", minHeight: 46 }}><Icon name="edit" size={17} /> Bearbeiten</Link>
        <Link href="/plan/neu" className="btn secondary small" style={{ width: "100%", minHeight: 46 }}><Icon name="plus" size={17} /> Eigener Plan</Link>
      </div>

      {buddy !== undefined && (
        <Link href="/buddy" className="card mini-buddy" style={{ display: "flex" }}>
          {buddy ? (
            (() => {
              const st = computeStats(workouts ?? [], profile?.daysPerWeek ?? plan.days.length);
              return (
                <>
                  <div className="fig">
                    <BuddyStage stage={normalizeEquipped(buddy.equipped).stage} height={80}>
                      <BuddyAvatar avatar={buddy.avatar} equipped={normalizeEquipped(buddy.equipped)} mood={st.mood} size={58} animate={false} level={st.level} />
                    </BuddyStage>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="row between">
                      <strong>{buddy.buddyName}</strong>
                      <span className="badge xp">Level {st.level}</span>
                    </div>
                    <div className="small muted">{moodText(st.mood, buddy.buddyName)}</div>
                  </div>
                </>
              );
            })()
          ) : (
            <>
              <div className="fig">
                <BuddyStage stage="studio" height={80}>
                  <BuddyAvatar mood="start" size={58} animate={false} />
                </BuddyStage>
              </div>
              <div style={{ flex: 1 }}>
                <strong>Erstelle deinen Fitness-Buddy</strong>
                <div className="small muted">Er trainiert mit dir, sammelt XP und schaltet Outfits und Bühnen frei.</div>
              </div>
            </>
          )}
        </Link>
      )}

      {plan.source === "standard" && !plan.edited && (
        <div className="banner">
          {aiError ?? "Das ist dein Standardplan für dein Ziel."} Du kannst mit diesem Plan sofort starten
          oder es nochmal mit der KI versuchen.
          <div style={{ marginTop: 8 }}>
            <button className="btn small secondary" onClick={retry} disabled={retrying}>
              {retrying ? "Wird erstellt …" : "Nochmal versuchen"}
            </button>
          </div>
        </div>
      )}

      {plan.notes.length > 0 && (
        <div className="card flat">
          <h3 style={{ marginBottom: 8 }}>Passend zu deinem Alltag</h3>
          {plan.notes.map((n: string, i: number) => (
            <p key={i} className="small muted" style={{ marginBottom: i === plan.notes.length - 1 ? 0 : 8 }}>{n}</p>
          ))}
        </div>
      )}

      <div className="day-tabs" role="tablist">
        {plan.days.map((d: any, i: number) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === dayIndex}
            className={`day-tab ${i === dayIndex ? "active" : ""}`}
            onClick={() => setActive(i)}
          >
            {d.title.split(" · ")[0]}
            {i === nextIndex && <span className="dot" aria-label="nächstes Training" />}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="row between" style={{ marginBottom: 4, alignItems: "flex-start" }}>
          <h2 style={{ margin: 0, fontSize: 24 }}>{day.title.split(" · ")[1] ?? day.title}</h2>
          <span className="badge neutral"><Icon name="clock" size={13} /> {formatMinutes(day.estMinutes)}</span>
        </div>
        <p className="small muted" style={{ marginBottom: 8 }}>{day.focus}</p>

        {day.exercises.map((e: any, j: number) => {
          const ex = EXERCISE_BY_ID[e.exerciseId];
          if (!ex) return null;
          const key = `${dayIndex}-${j}`;
          return (
            <div key={key} className="ex-row">
              <div className="ex-head">
                <span className="ex-idx">{String(j + 1).padStart(2, "0")}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link href={`/uebung/${ex.id}`} className="ex-name" style={{ display: "block" }}>{ex.name}</Link>
                  <div className="ex-meta">
                    {e.sets > 1 ? `${e.sets} × ${e.reps}` : e.reps}
                  </div>
                  <div className="chipline">
                    <span>{ex.category === "mobilitaet" ? (ex.id === "cooldown" ? "Abschluss" : "Aufwärmen") : GROUP_LABELS[ex.group]}</span>
                    {ex.advanced && <span style={{ color: "var(--energy)" }}>Fortgeschritten</span>}
                  </div>
                </div>
                <button
                  className="why-btn"
                  aria-expanded={!!openWhy[key]}
                  onClick={() => setOpenWhy((o) => ({ ...o, [key]: !o[key] }))}
                >
                  {openWhy[key] ? "Schließen" : "Warum?"}
                </button>
              </div>
              {openWhy[key] && <div className="why-box" style={{ marginLeft: 38 }}>{e.why}</div>}
            </div>
          );
        })}
      </div>

      <Link href={`/training/${dayIndex}`} className="btn" style={{ marginBottom: 12 }}>
        <Icon name="play" fill stroke={0} size={18} />
        {dayIndex === nextIndex ? "Training starten" : "Dieses Training starten"}
      </Link>
      <Link href="/mythen" className="card row between" style={{ display: "flex", marginTop: 18 }}>
        <span className="icon-pill" style={{ background: "rgba(139,124,255,0.18)", color: "var(--violet)", flex: "0 0 46px" }}><Icon name="search" /></span>
        <div style={{ flex: 1 }}>
          <strong>Mythen-Check</strong>
          <div className="small muted">Tipp aus TikTok oder YouTube gehört? Prüf, ob er stimmt.</div>
        </div>
        <Icon name="chevron" size={18} style={{ color: "var(--ink-3)" }} />
      </Link>
      <p className="footer-note">
        {plan.source === "ai" ? "Inhalte sind KI-generiert und ersetzen" : "Der Plan ersetzt"} keine ärztliche Beratung.
      </p>
      <BottomNav />
    </main>
  );
}

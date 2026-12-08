"use client";

import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/convex/_generated/api";
import { EXERCISE_BY_ID } from "@/convex/exercises";
import { normalizeEquipped } from "@/convex/cosmetics";
import { computeStats } from "@/convex/gamification";
import BuddyAvatar from "@/components/BuddyAvatar";
import BuddyStage from "@/components/BuddyStage";
import Icon from "@/components/Icon";
import { useSessionToken } from "@/lib/session";
import { firstNumber, suggestionFor, unitOf } from "@/lib/progression";

type SetState = { reps: string; weight: string; done: boolean };
type Rest = { endsAt: number; total: number; label: string } | null;

function vibrate(p: number | number[]) {
  try {
    navigator.vibrate?.(p);
  } catch {}
}

/** Zählt die gewonnenen XP sichtbar hoch. */
function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return setN(to);
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 1100);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{n}</>;
}

function restSeconds(goal: string | undefined, category: string) {
  if (category === "mobilitaet") return 0;
  if (category === "ausdauer") return 30;
  return goal === "muskelaufbau" ? 90 : goal === "abnehmen" ? 45 : goal === "ausdauer" ? 40 : 60;
}

export default function TrainingPage() {
  const params = useParams<{ day: string }>();
  const dayIndex = parseInt(params?.day ?? "0", 10) || 0;
  const router = useRouter();
  const token = useSessionToken();
  const plan = useQuery(api.plans.current, token ? { token } : "skip");
  const workouts = useQuery(api.workouts.list, token ? { token } : "skip");
  const profile = useQuery(api.profiles.get, token ? { token } : "skip");
  const buddy = useQuery(api.social.me, token ? { token } : "skip");
  const saveWorkout = useMutation(api.workouts.save);
  const setFeedback = useMutation(api.workouts.setFeedback);

  const [state, setState] = useState<SetState[][] | null>(null);
  const [mode, setMode] = useState<"focus" | "list">("focus");
  const [exIdx, setExIdx] = useState(0);
  const [rest, setRest] = useState<Rest>(null);
  const [now, setNow] = useState(Date.now());
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [levelBefore, setLevelBefore] = useState<number | null>(null);

  const day = plan?.days?.[dayIndex];

  useEffect(() => {
    if (!day || !workouts || state) return;
    setState(
      day.exercises.map((e: any) => {
        const ex = EXERCISE_BY_ID[e.exerciseId];
        const sug = suggestionFor(e.exerciseId, workouts);
        const reps = String(sug.reps ?? firstNumber(e.reps));
        const weight = ex?.usesWeight ? String(sug.weight ?? "") : "";
        return Array.from({ length: Math.max(1, e.sets) }, () => ({ reps, weight, done: false }));
      }),
    );
  }, [day, workouts, state]);

  // Pausen-Timer
  useEffect(() => {
    if (!rest) return;
    const t = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(t);
  }, [rest]);
  const restLeft = rest ? Math.max(0, Math.ceil((rest.endsAt - now) / 1000)) : 0;
  useEffect(() => {
    if (rest && restLeft === 0) {
      vibrate([90, 60, 90]);
      setRest(null);
    }
  }, [rest, restLeft]);

  const equipped = useMemo(() => normalizeEquipped(buddy?.equipped), [buddy]);

  if (plan === null) {
    return (
      <main className="shell no-nav">
        <h1>Noch kein Plan</h1>
        <Link className="btn" href="/onboarding">Plan erstellen</Link>
      </main>
    );
  }
  if (!day || !state || !workouts) {
    return (
      <main className="shell no-nav">
        <div className="center-screen"><div className="spinner" aria-hidden /></div>
      </main>
    );
  }

  const totalSets = state.reduce((n, s) => n + s.length, 0);
  const doneSets = state.reduce((n, s) => n + s.filter((x) => x.done).length, 0);

  function update(i: number, j: number, patch: Partial<SetState>) {
    setState((prev) => prev!.map((sets, a) => (a !== i ? sets : sets.map((s, b) => (b !== j ? s : { ...s, ...patch })))));
    setError(null);
  }

  async function finish() {
    if (doneSets === 0) {
      setError("Hake mindestens einen Satz ab, damit dein Training gespeichert werden kann.");
      return;
    }
    setSaving(true);
    setRest(null);
    setLevelBefore(computeStats(workouts ?? [], profile?.daysPerWeek ?? 3).level);
    try {
      const id = await saveWorkout({
        token: token!,
        planId: plan!._id,
        dayIndex,
        dayTitle: day.title,
        entries: day.exercises.map((e: any, i: number) => ({
          exerciseId: e.exerciseId,
          sets: state![i].map((s) => {
            const w = parseFloat(s.weight.replace(",", "."));
            const set: { reps: number; done: boolean; weight?: number } = { reps: parseInt(s.reps, 10) || 0, done: s.done };
            if (Number.isFinite(w)) set.weight = w;
            return set;
          }),
        })),
      });
      vibrate([40, 40, 120]);
      setSavedId(id as unknown as string);
    } catch (e) {
      console.error(e);
      setError("Speichern hat nicht geklappt. Bitte versuch es nochmal.");
    } finally {
      setSaving(false);
    }
  }

  async function giveFeedback(fb: "zu_leicht" | "passt" | "zu_schwer" | null) {
    if (fb && savedId && token) {
      try {
        await setFeedback({ token, workoutId: savedId as any, feedback: fb });
      } catch (e) {
        console.error(e);
      }
    }
    router.push(buddy ? "/buddy" : "/fortschritt");
  }

  /* ---------------- Abschluss ---------------- */
  if (savedId) {
    const after = computeStats(workouts ?? [], profile?.daysPerWeek ?? 3);
    const gained = Math.min(150, 50 + 5 * doneSets);
    const levelUp = levelBefore !== null && after.level > levelBefore;
    return (
      <main className="shell no-nav">
        <div style={{ paddingTop: 8 }}>
          {buddy ? (
            <BuddyStage stage={equipped.stage} height={280}>
              <div style={{ marginBottom: 2 }}>
                <BuddyAvatar avatar={buddy.avatar} equipped={equipped} mood="top" size={160} level={after.level} />
              </div>
            </BuddyStage>
          ) : null}
          <div style={{ textAlign: "center", marginTop: 18 }}>
            <p className="muted" style={{ margin: 0 }}>{day.title.split(" · ")[1] ?? day.title} geschafft</p>
            <div className="xp-gain">+<CountUp to={gained} /> XP</div>
            <p className="muted small">{doneSets} von {totalSets} Sätzen{buddy ? ` · ${buddy.buddyName} ist wieder voller Energie` : ""}</p>
            {levelUp && <div className="banner info">Level {after.level} erreicht. Bei deinem Buddy wartet eine Überraschung.</div>}
          </div>
          <h2 style={{ marginTop: 18 }}>Wie war es?</h2>
          <div className="options" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
            {([
              ["zu_leicht", "Zu leicht"],
              ["passt", "Passt"],
              ["zu_schwer", "Zu schwer"],
            ] as const).map(([k, l]) => (
              <button key={k} className="option center" onClick={() => giveFeedback(k)}>{l}</button>
            ))}
          </div>
          <p className="tiny" style={{ marginTop: 10 }}>Dein nächstes Training passt Gewicht oder Wiederholungen daran an (+10 XP).</p>
          <button className="btn ghost" style={{ marginTop: 6 }} onClick={() => giveFeedback(null)}>Überspringen</button>
        </div>
      </main>
    );
  }

  /* ---------------- Fokus-Modus ---------------- */
  const i = Math.min(exIdx, day.exercises.length - 1);
  const pe = day.exercises[i];
  const ex = EXERCISE_BY_ID[pe.exerciseId];
  const sets = state[i];
  const cur = sets.findIndex((s) => !s.done);
  const curIdx = cur === -1 ? sets.length - 1 : cur;
  const allDone = cur === -1;
  const unit = unitOf(pe.reps);
  const sug = suggestionFor(pe.exerciseId, workouts);
  const next = day.exercises[i + 1];
  const nextEx = next ? EXERCISE_BY_ID[next.exerciseId] : null;
  const isLast = i === day.exercises.length - 1;

  function tick() {
    if (allDone) {
      if (isLast) finish();
      else setExIdx(i + 1);
      return;
    }
    update(i, curIdx, { done: true });
    vibrate(25);
    const moreSets = curIdx < sets.length - 1;
    const secs = restSeconds(profile?.goal, ex?.category ?? "kraft");
    if (moreSets && secs > 0) {
      setRest({ endsAt: Date.now() + secs * 1000, total: secs, label: `Satz ${curIdx + 2} · ${ex?.name}` });
      setNow(Date.now());
    } else if (!moreSets && !isLast) {
      if (secs > 0) {
        setRest({ endsAt: Date.now() + secs * 1000, total: secs, label: `Als Nächstes: ${nextEx?.name}` });
        setNow(Date.now());
      }
      setExIdx(i + 1);
    }
  }

  const cheer =
    doneSets === 0 ? "Los geht's – ich bin bereit!" : isLast && allDone ? "Geschafft! Lass uns speichern." : isLast ? "Letzte Übung, zieh durch!" : doneSets / totalSets > 0.5 ? "Mehr als die Hälfte, stark!" : "Sauber, weiter so!";
  const step = unit === "Sek" ? 5 : 1;

  if (mode === "list") {
    return (
      <main className="shell no-nav">
        <div className="topbar">
          <button className="back" onClick={() => setMode("focus")}><Icon name="focus" size={18} /> Fokus-Modus</button>
          <span className="tiny">{doneSets}/{totalSets} Sätze</span>
        </div>
        <h1>{day.title.split(" · ")[1] ?? day.title}</h1>
        {day.exercises.map((e: any, a: number) => {
          const x = EXERCISE_BY_ID[e.exerciseId];
          if (!x) return null;
          const u = unitOf(e.reps);
          return (
            <div key={a} className="card">
              <div className="ex-head">
                <div>
                  <div className="ex-name">{x.name}</div>
                  <div className="ex-meta">Ziel: {e.sets > 1 ? `${e.sets} × ${e.reps}` : e.reps}</div>
                </div>
                <button className="why-btn" onClick={() => { setExIdx(a); setMode("focus"); }}>Fokus</button>
              </div>
              {state[a].map((s, b) => (
                <div key={b} className={`set-row ${x.usesWeight ? "" : "noweight"}`}>
                  <div className="set-num">{b + 1}</div>
                  <div className="num-wrap">
                    <input className="num-input" inputMode="numeric" aria-label={`Satz ${b + 1} ${u}`} value={s.reps} onChange={(ev) => update(a, b, { reps: ev.target.value.replace(/[^0-9]/g, "") })} />
                    <span>{u}</span>
                  </div>
                  {x.usesWeight && (
                    <div className="num-wrap">
                      <input className="num-input" inputMode="decimal" placeholder="0" aria-label={`Satz ${b + 1} Gewicht`} value={s.weight} onChange={(ev) => update(a, b, { weight: ev.target.value.replace(/[^0-9.,]/g, "") })} />
                      <span>kg</span>
                    </div>
                  )}
                  <button className={`check ${s.done ? "on" : ""}`} aria-pressed={s.done} aria-label={`Satz ${b + 1} abhaken`} onClick={() => update(a, b, { done: !s.done })}>
                    <Icon name="check" stroke={3} />
                  </button>
                </div>
              ))}
            </div>
          );
        })}
        {error && <div className="banner">{error}</div>}
        <button className="btn" onClick={finish} disabled={saving}>{saving ? "Wird gespeichert …" : "Training beenden"}</button>
      </main>
    );
  }

  return (
    <main className="shell no-nav focus">
      {rest && (
        <div className="rest" role="timer" aria-live="polite">
          <p className="muted" style={{ margin: 0 }}>Pause</p>
          <div className="rest-ring">
            <svg width="250" height="250" viewBox="0 0 250 250">
              <circle cx="125" cy="125" r="112" stroke="rgba(255,255,255,0.08)" strokeWidth="12" fill="none" />
              <circle cx="125" cy="125" r="112" stroke="var(--accent)" strokeWidth="22" fill="none" opacity="0.12" strokeDasharray={2 * Math.PI * 112} strokeDashoffset={2 * Math.PI * 112 * (1 - restLeft / rest.total)} />
              <circle
                cx="125"
                cy="125"
                r="112"
                stroke="var(--accent)"
                strokeWidth="12"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 112}
                strokeDashoffset={2 * Math.PI * 112 * (1 - restLeft / rest.total)}
                style={{ transition: "stroke-dashoffset 0.25s linear" }}
              />
            </svg>
            <div className="t">
              <b>{Math.floor(restLeft / 60)}:{String(restLeft % 60).padStart(2, "0")}</b>
              <span>{rest.label}</span>
            </div>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <button className="btn secondary" onClick={() => setRest({ ...rest, endsAt: rest.endsAt + 15000, total: rest.total + 15 })}>+15 Sek.</button>
            <button className="btn" onClick={() => setRest(null)}>Weiter</button>
          </div>
        </div>
      )}

      <div className="focus-top">
        <button className="round-btn" onClick={() => router.push("/plan")} aria-label="Training verlassen"><Icon name="close" size={20} /></button>
        <div className="focus-segs" aria-label={`Übung ${i + 1} von ${day.exercises.length}`}>
          {state.map((s, a) => (
            <i key={a} style={{ outline: a === i ? "1px solid rgba(255,255,255,0.35)" : undefined, outlineOffset: 2 }}>
              <b style={{ ["--w" as any]: `${(s.filter((x) => x.done).length / s.length) * 100}%` }} />
            </i>
          ))}
        </div>
        <button className="round-btn" onClick={() => setMode("list")} aria-label="Als Liste anzeigen"><Icon name="list" size={20} /></button>
      </div>

      {buddy && (
        <div className="cheer">
          <div className="fig">
            <BuddyStage stage={equipped.stage} height={72}>
              <BuddyAvatar avatar={buddy.avatar} equipped={equipped} mood={doneSets > 0 ? "top" : "start"} size={54} animate={false} level={levelBefore ?? 1} />
            </BuddyStage>
          </div>
          <div className="speech" style={{ marginBottom: 14 }}>{cheer}</div>
        </div>
      )}

      <div className="focus-ex">
        <div className="k">Übung {i + 1} von {day.exercises.length} · {ex?.muscles}</div>
        <h1>{ex?.name}</h1>
        <Link href={`/uebung/${ex?.id}`} className="link" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
          <Icon name="info" size={16} /> So geht's
        </Link>
      </div>

      <div className="set-dots" aria-label={`Satz ${curIdx + 1} von ${sets.length}`}>
        {sets.map((s, b) => (
          <i key={b} className={s.done ? "done" : b === curIdx ? "cur" : ""} />
        ))}
      </div>

      <div className={`dials ${ex?.usesWeight ? "" : "one"}`}>
        <div className="dial">
          <div className="lbl">{unit === "Wdh" ? "Wiederholungen" : unit === "Sek" ? "Sekunden" : "Minuten"}</div>
          <div className="val">{sets[curIdx].reps || 0}</div>
          <div className="ctrl">
            <button aria-label="Weniger" onClick={() => update(i, curIdx, { reps: String(Math.max(0, (parseInt(sets[curIdx].reps, 10) || 0) - step)) })}><Icon name="minus" /></button>
            <button aria-label="Mehr" onClick={() => update(i, curIdx, { reps: String((parseInt(sets[curIdx].reps, 10) || 0) + step) })}><Icon name="plus" /></button>
          </div>
        </div>
        {ex?.usesWeight && (
          <div className="dial">
            <div className="lbl">Gewicht</div>
            <div className="val">{sets[curIdx].weight || 0}<small>kg</small></div>
            <div className="ctrl">
              <button aria-label="2,5 kg weniger" onClick={() => update(i, curIdx, { weight: String(Math.max(0, (parseFloat(sets[curIdx].weight.replace(",", ".")) || 0) - 2.5)) })}><Icon name="minus" /></button>
              <button aria-label="2,5 kg mehr" onClick={() => update(i, curIdx, { weight: String((parseFloat(sets[curIdx].weight.replace(",", ".")) || 0) + 2.5) })}><Icon name="plus" /></button>
            </div>
          </div>
        )}
      </div>
      <p className="tiny" style={{ marginTop: -4 }}>Ziel: {pe.sets > 1 ? `${pe.sets} × ${pe.reps}` : pe.reps}</p>
      {sug.reason && (
        <div className="suggest"><Icon name="sparkle" size={16} /> {sug.reason}</div>
      )}

      <div style={{ flex: 1 }} />
      {error && <div className="banner" style={{ marginTop: 12 }}>{error}</div>}

      {nextEx && (
        <div className="next-up">
          <div style={{ flex: 1 }}>
            <div className="k">Als Nächstes</div>
            <div className="ex-name" style={{ fontSize: 15 }}>{nextEx.name}</div>
          </div>
          <span className="tiny">{next.sets > 1 ? `${next.sets} × ${next.reps}` : next.reps}</span>
        </div>
      )}

      <button className="btn" onClick={tick} disabled={saving} style={{ marginTop: 14, minHeight: 64, fontSize: 18 }}>
        <Icon name="check" stroke={3} />
        {allDone ? (isLast ? (saving ? "Wird gespeichert …" : "Training beenden") : "Nächste Übung") : `Satz ${curIdx + 1} geschafft`}
      </button>
      <div className="row between" style={{ marginTop: 10 }}>
        <button className="back" onClick={() => setExIdx(Math.max(0, i - 1))} disabled={i === 0} style={{ opacity: i === 0 ? 0.3 : 1 }}>
          <Icon name="back" size={16} /> Zurück
        </button>
        {!isLast ? (
          <button className="back" onClick={() => setExIdx(i + 1)}>Übung überspringen <Icon name="chevron" size={16} /></button>
        ) : (
          <button className="back" onClick={finish} disabled={saving}>Jetzt beenden <Icon name="chevron" size={16} /></button>
        )}
      </div>
    </main>
  );
}

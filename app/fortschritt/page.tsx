"use client";

import Link from "next/link";
import { ITEMS } from "@/convex/cosmetics";
import { EXERCISE_BY_ID } from "@/convex/exercises";
import BottomNav from "@/components/BottomNav";
import Medal from "@/components/Medal";
import { ACHIEVEMENT_ICONS } from "@/components/Icon";
import { useGame } from "@/lib/game";

type Point = { t: number; v: number };

function Sparkline({ points, unit }: { points: Point[]; unit: string }) {
  const W = 300, H = 104, P = 14;
  const vs = points.map((p) => p.v);
  const min = Math.min(...vs), max = Math.max(...vs);
  const span = max - min || 1;
  const x = (i: number) => (points.length === 1 ? W / 2 : P + (i * (W - 2 * P)) / (points.length - 1));
  const y = (v: number) => (max === min ? H / 2 : H - P - ((v - min) / span) * (H - 2 * P));
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join(" ");
  const area = `${d} L${x(points.length - 1)},${H} L${x(0)},${H} Z`;
  const fmt = (n: number) => n.toLocaleString("de-DE", { maximumFractionDigits: 1 });
  const last = points[points.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} role="img" aria-label={`Verlauf von ${fmt(points[0].v)} auf ${fmt(last.v)} ${unit}`}>
      {points.length > 1 && <path d={area} fill="var(--accent)" opacity="0.12" />}
      {points.length > 1 && <path d={d} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
      {points.map((p, i) => (
        <circle key={i} cx={x(i)} cy={y(p.v)} r={i === points.length - 1 ? 5.5 : 3.5} fill={i === points.length - 1 ? "var(--accent)" : "var(--surface)"} stroke="var(--accent)" strokeWidth="2" />
      ))}
      <text x={x(points.length - 1)} y={Math.max(14, y(last.v) - 11)} textAnchor={points.length === 1 ? "middle" : "end"} fontSize="13" fontWeight="800" fill="var(--ink)">
        {fmt(last.v)} {unit}
      </text>
    </svg>
  );
}

export default function AchievementsPage() {
  const g = useGame();

  if (g.loading) {
    return (
      <main className="shell">
        <div className="center-screen"><div className="spinner" aria-hidden /></div>
        <BottomNav />
      </main>
    );
  }

  const s = g.stats;
  const workouts = g.workouts as any[];
  const done = g.achievements.filter((a) => a.done).length;
  const rewardFor = (id: string) => ITEMS.find((i) => "achievement" in i.unlock && i.unlock.achievement === id);

  const totalSets = workouts.reduce(
    (n: number, w: any) => n + w.entries.reduce((m: number, e: any) => m + e.sets.filter((x: any) => x.done).length, 0),
    0,
  );

  // Verlauf pro Übung: Gewicht oder beste Wiederholungen
  const series = new Map<string, { points: Point[]; unit: string }>();
  for (const w of workouts) {
    for (const e of w.entries) {
      const ex = EXERCISE_BY_ID[e.exerciseId];
      if (!ex || ex.category === "mobilitaet") continue;
      const ds = e.sets.filter((x: any) => x.done);
      if (!ds.length) continue;
      const maxW = Math.max(0, ...ds.map((x: any) => x.weight ?? 0));
      const useWeight = ex.usesWeight && maxW > 0;
      const v = useWeight ? maxW : Math.max(0, ...ds.map((x: any) => x.reps ?? 0));
      if (v <= 0) continue;
      const unit = useWeight ? "kg" : ex.unit === "sek" ? "Sek." : "Wdh.";
      const cur = series.get(e.exerciseId) ?? { points: [], unit };
      cur.points.push({ t: w.completedAt, v });
      cur.unit = unit;
      series.set(e.exerciseId, cur);
    }
  }
  const sorted = [...series.entries()].sort((a, b) => b[1].points.length - a[1].points.length).slice(0, 6);

  return (
    <main className="shell">
      <h1>Erfolge</h1>
      <p className="muted">
        {done === 0 ? "Dein erstes Training schaltet direkt deinen ersten Erfolg frei." : `${done} von ${g.achievements.length} Erfolgen geschafft. Jeder bringt deinem Buddy etwas Neues.`}
      </p>

      <div className="stats">
        <div className="stat xp"><div className="val">{s.totalXp}</div><div className="lbl">XP gesamt</div></div>
        <div className="stat go"><div className="val">{s.totalWorkouts}</div><div className="lbl">Trainings</div></div>
        <div className="stat energy"><div className="val">{s.bestStreak}</div><div className="lbl">Beste Serie (Wochen)</div></div>
      </div>

      <div className="section-title"><h2>Medaillen</h2><span className="tiny">{done} / {g.achievements.length}</span></div>
      <div className="ach-grid" style={{ marginBottom: 24 }}>
        {[...g.achievements].sort((a, b) => Number(b.done) - Number(a.done)).map((a) => {
          const reward = rewardFor(a.id);
          return (
            <div key={a.id} className={`ach ${a.done ? "done" : ""}`}>
              <Medal icon={ACHIEVEMENT_ICONS[a.id] ?? "star"} done={a.done} pct={a.current / a.target} />
              <div className="t">{a.title}</div>
              <div className="d">{a.done ? a.description : a.target > 1 ? `${a.current} / ${a.target} · ${a.description}` : a.description}</div>
              {reward && <div className="reward">{a.done ? reward.name : `Belohnung: ${reward.name}`}</div>}
            </div>
          );
        })}
      </div>

      {workouts.length === 0 ? (
        <div className="card raised" style={{ textAlign: "center", padding: 24 }}>
          <h2>Noch keine Trainings</h2>
          <p className="muted">Nach deinem ersten Training siehst du hier, wie sich deine Gewichte entwickeln.</p>
          <Link href="/plan" className="btn">Zum Plan</Link>
        </div>
      ) : (
        <>
          <div className="section-title"><h2>Dein Verlauf</h2></div>
          <p className="tiny" style={{ marginTop: -6 }}>{totalSets} Sätze geschafft, {s.weekCount} von {s.weekGoal} Trainings diese Woche</p>
          {sorted.map(([id, sr]) => {
            const ex = EXERCISE_BY_ID[id];
            const diff = sr.points[sr.points.length - 1].v - sr.points[0].v;
            return (
              <div key={id} className="card">
                <div className="row between">
                  <strong>{ex.name}</strong>
                  {sr.points.length > 1 && diff !== 0 && (
                    <span className={`badge ${diff > 0 ? "" : "neutral"}`}>
                      {diff > 0 ? "+" : ""}
                      {diff.toLocaleString("de-DE", { maximumFractionDigits: 1 })} {sr.unit}
                    </span>
                  )}
                </div>
                <Sparkline points={sr.points} unit={sr.unit} />
                {sr.points.length === 1 && <p className="tiny" style={{ margin: 0 }}>Nach dem nächsten Training siehst du hier deine Entwicklung.</p>}
              </div>
            );
          })}
        </>
      )}
      <BottomNav />
    </main>
  );
}

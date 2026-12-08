"use client";

import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { ITEMS } from "@/convex/cosmetics";
import { EXERCISE_BY_ID } from "@/convex/exercises";
import { moodText, weekStart, xpForLevel } from "@/convex/gamification";
import { formatMinutes } from "@/convex/planLogic";
import BottomNav from "@/components/BottomNav";
import BuddyAvatar, { EVOLUTIONS, evolutionFor, nextEvolution } from "@/components/BuddyAvatar";
import BuddyCreator from "@/components/BuddyCreator";
import BuddyStage from "@/components/BuddyStage";
import Celebration from "@/components/Celebration";
import Icon from "@/components/Icon";
import ItemThumb from "@/components/ItemThumb";
import { useGame, useNewUnlocks } from "@/lib/game";

const WEEKDAYS = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const SHORT = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

function XpRing({ level, pct }: { level: number; pct: number }) {
  const r = 28;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring-wrap glass" style={{ borderRadius: "50%" }} aria-label={`Level ${level}, ${Math.round(pct * 100)} % zum nächsten Level`}>
      <svg width="66" height="66" viewBox="0 0 66 66">
        <circle cx="33" cy="33" r={r} stroke="rgba(255,255,255,0.12)" strokeWidth="5" fill="none" />
        <circle cx="33" cy="33" r={r} stroke="var(--xp)" strokeWidth="5" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: "stroke-dashoffset 1s var(--ease)", filter: "drop-shadow(0 0 6px rgba(255,210,63,0.6))" }} />
      </svg>
      <div className="ring-label">
        {level}
        <small>Level</small>
      </div>
    </div>
  );
}

export default function BuddyHome() {
  const router = useRouter();
  const g = useGame();
  const plan = useQuery(api.plans.current, g.token ? { token: g.token } : "skip");
  const account = useQuery(api.auth.me, g.token ? { token: g.token } : "skip");
  const markNudges = useMutation(api.social.markNudgesSeen);
  const [editing, setEditing] = useState(false);
  const news = useNewUnlocks(g.buddy?.id, g.stats.level, g.achievements, g.unlocked, !g.loading && !!g.buddy);

  if (g.loading || plan === undefined) {
    return (
      <main className="shell">
        <div className="center-screen"><div className="spinner" aria-hidden /></div>
        <BottomNav />
      </main>
    );
  }

  if (!g.buddy || editing) {
    return (
      <main className="shell">
        <BuddyCreator
          initialName={g.buddy?.buddyName}
          initialAvatar={g.buddy?.avatar}
          equipped={g.equipped}
          level={g.stats.level}
          onDone={() => setEditing(false)}
          onCancel={g.buddy ? () => setEditing(false) : undefined}
        />
        <BottomNav />
      </main>
    );
  }

  const s = g.stats;
  const b = g.buddy;
  const xpPct = Math.min(1, s.xpIntoLevel / s.xpForNext);
  const energyColor = s.energy >= 70 ? "var(--accent)" : s.energy >= 40 ? "var(--xp)" : "var(--energy)";

  // Nächstes Training
  const doneInPlan = plan ? g.workouts.filter((w: any) => w.planId === plan._id).length : 0;
  const nextIndex = plan ? doneInPlan % plan.days.length : 0;
  const nextDay = plan?.days[nextIndex];
  const nextGroups = nextDay
    ? [...new Set(nextDay.exercises.map((e: any) => EXERCISE_BY_ID[e.exerciseId]?.category).filter((c: any) => c === "kraft"))].length
    : 0;

  // Wochen-Leiste: erledigte Tage aus dem Verlauf, geplante aus den Tagesnamen des Plans
  const ws = weekStart(Date.now());
  const todayIdx = (new Date().getDay() + 6) % 7;
  const doneDays = new Set(
    g.workouts.filter((w: any) => w.completedAt >= ws).map((w: any) => (new Date(w.completedAt).getDay() + 6) % 7),
  );
  const plannedDays = new Set(
    (plan?.days ?? []).map((d: any) => WEEKDAYS.indexOf(d.title.split(" · ")[0])).filter((x: number) => x >= 0),
  );

  // Nächste Belohnungen
  const done = new Set(g.achievements.filter((a) => a.done).map((a) => a.id as string));
  const isOpen = (slot: string, id: string) => g.unlocked.some((u) => u.slot === slot && u.id === id);
  const locked = ITEMS.filter((i) => !("free" in i.unlock) && !isOpen(i.slot, i.id));
  const achItem = locked
    .filter((i) => "achievement" in i.unlock && !done.has((i.unlock as any).achievement))
    .map((i) => ({ item: i, ach: g.achievements.find((a) => a.id === (i.unlock as any).achievement) }))
    .filter((x) => !!x.ach)
    .sort((x, y) => y.ach!.current / y.ach!.target - x.ach!.current / x.ach!.target)[0];
  const lvlItem = locked.filter((i) => "level" in i.unlock).sort((x, y) => (x.unlock as any).level - (y.unlock as any).level)[0];
  const rewards = [
    achItem && { item: achItem.item, text: achItem.ach!.description, progress: `${achItem.ach!.current}/${achItem.ach!.target}`, pct: achItem.ach!.current / achItem.ach!.target },
    lvlItem && {
      item: lvlItem,
      text: `Wird mit Level ${(lvlItem.unlock as any).level} freigeschaltet`,
      progress: `${Math.max(0, xpForLevel((lvlItem.unlock as any).level) - s.totalXp)} XP`,
      pct: Math.min(1, s.totalXp / xpForLevel((lvlItem.unlock as any).level)),
    },
  ].filter(Boolean) as { item: any; text: string; progress: string; pct: number }[];

  const hour = new Date().getHours();
  const greet = hour < 11 ? "Guten Morgen" : hour < 18 ? "Hallo" : "Guten Abend";

  return (
    <main className="shell">
      {news.hasNews && (
        <Celebration
          avatar={b.avatar}
          equipped={g.equipped}
          level={g.stats.level}
          levelUp={news.levelUp}
          level={s.level}
          items={news.newItems}
          achievements={news.newAchievements}
          onClose={news.markSeen}
          onWardrobe={() => {
            news.markSeen();
            router.push("/buddy/garderobe");
          }}
        />
      )}

      <header className="home-head rise">
        <div className="hello">
          {greet}
          <strong>{account?.name?.split(" ")[0] ?? "Champ"}</strong>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <Link href="/buddy/garderobe" className="icon-pill card" style={{ margin: 0, padding: 0 }} aria-label="Garderobe">
            <Icon name="hanger" />
          </Link>
          <Link href="/profil" className="icon-pill card" style={{ margin: 0, padding: 0 }} aria-label="Profil und Einstellungen">
            <Icon name="settings" />
          </Link>
        </div>
      </header>

      <div className="home-stage rise" style={{ ["--d" as any]: "60ms" }}>
        <BuddyStage stage={g.equipped.stage} height={400}>
          <div className="stage-top">
            <XpRing level={s.level} pct={xpPct} />
            <div style={{ textAlign: "right" }}>
              <div className="display" style={{ fontSize: 28, fontWeight: 800, textShadow: "0 2px 14px rgba(0,0,0,0.45)", lineHeight: 1 }}>{b.buddyName}</div>
              <div className="level-pill" style={{ marginTop: 8 }}>{evolutionFor(s.level).name} · {s.levelTitle}</div>
            </div>
          </div>
          <div className="speech-wrap" style={{ top: 98 }}>
            <div className="speech">{moodText(s.mood, b.buddyName)}</div>
          </div>
          <div style={{ marginBottom: 6, position: "relative", zIndex: 1 }}>
            <BuddyAvatar avatar={b.avatar} equipped={g.equipped} mood={s.mood} size={188} level={s.level} />
          </div>
        </BuddyStage>
      </div>

      {b.nudges.length > 0 && (
        <div className="banner info row between">
          <span>
            {b.nudges.map((n: any) => n.from).filter((v: string, i: number, a: string[]) => a.indexOf(v) === i).join(", ")}{" "}
            {b.nudges.length === 1 ? "hat" : "haben"} dich angestupst
          </span>
          <button className="btn small secondary" onClick={() => g.token && markNudges({ token: g.token })}>Danke</button>
        </div>
      )}

      <div className="kpis rise" style={{ ["--d" as any]: "120ms" }}>
        <div>
          <div className="v" style={{ color: energyColor }}><Icon name="bolt" size={20} fill stroke={0} />{s.energy}</div>
          <div className="k">Energie in %</div>
        </div>
        <div>
          <div className="v" style={{ color: s.weekStreak > 0 ? "var(--energy)" : undefined }}><Icon name="flame" size={20} />{s.weekStreak}</div>
          <div className="k">Wochen-Serie</div>
        </div>
        <div>
          <div className="v" style={{ color: "var(--xp)" }}>{s.xpIntoLevel}<span style={{ fontSize: 14, color: "var(--ink-3)" }}>/{s.xpForNext}</span></div>
          <div className="k">XP bis Level {s.level + 1}</div>
        </div>
      </div>

      {nextDay && (
        <section className="today rise" style={{ ["--d" as any]: "180ms" }}>
          <div className="label"><Icon name="calendar" size={15} /> Dein nächstes Training</div>
          <div className="title">{nextDay.title.split(" · ")[1] ?? nextDay.title}</div>
          <div className="meta">
            <span><Icon name="clock" size={15} /> {formatMinutes(nextDay.estMinutes)}</span>
            <span><Icon name="dumbbell" size={15} /> {nextDay.exercises.length} Übungen</span>
            {nextGroups > 0 && <span><Icon name="sparkle" size={15} /> bis +150 XP</span>}
          </div>
          <Link href={`/training/${nextIndex}`} className="btn">
            <Icon name="play" fill stroke={0} size={18} /> Mit {b.buddyName} starten
          </Link>
        </section>
      )}

      <div className="section-title"><h2>Diese Woche</h2><span className="tiny">{s.weekCount} von {s.weekGoal} Trainings</span></div>
      <div className="week">
        {SHORT.map((d, i) => (
          <div key={d} className={`d ${doneDays.has(i) ? "done" : plannedDays.has(i) ? "planned" : ""} ${i === todayIdx ? "today" : ""}`}>
            <div className="c">{doneDays.has(i) && <Icon name="check" stroke={3} size={18} />}</div>
            {d}
          </div>
        ))}
      </div>

      {(() => {
        const cur = evolutionFor(s.level);
        const nxt = nextEvolution(s.level);
        const need = nxt ? Math.max(0, xpForLevel(nxt.from) - s.totalXp) : 0;
        const pct = nxt ? Math.min(1, s.totalXp / xpForLevel(nxt.from)) : 1;
        return (
          <>
            <div className="section-title"><h2>Evolution</h2><span className="tiny">Stufe {cur.stage} von {EVOLUTIONS.length}</span></div>
            <section className="evo card">
              <div className="evo-track">
                {EVOLUTIONS.map((e) => {
                  const reached = s.level >= e.from;
                  return (
                    <div key={e.stage} className={`evo-step ${reached ? "on" : ""} ${e.stage === cur.stage ? "now" : ""}`}>
                      <div className="evo-fig">
                        <BuddyAvatar avatar={b.avatar} equipped={{ top: "tee", head: "none", accessory: "none", shoes: "standard" }} mood="gut" size={58} animate={false} level={e.from} />
                        {!reached && <Icon name="lock" size={14} className="evo-lock" />}
                      </div>
                      <div className="evo-name">{e.name}</div>
                      <div className="evo-lvl">Lv. {e.from}</div>
                    </div>
                  );
                })}
              </div>
              {nxt ? (
                <>
                  <div className="row between" style={{ marginTop: 14 }}>
                    <span className="small"><b style={{ color: "var(--ink)" }}>{nxt.name}</b> ab Level {nxt.from}</span>
                    <span className="tiny" style={{ color: "var(--xp)", fontWeight: 650 }}>noch {need} XP</span>
                  </div>
                  <div className="meter-track" style={{ height: 6, marginTop: 8 }}>
                    <div className="meter-fill" style={{ width: `${pct * 100}%`, background: "var(--xp)" }} />
                  </div>
                </>
              ) : (
                <p className="small" style={{ marginTop: 14, marginBottom: 0 }}>Höchste Stufe erreicht. {b.buddyName} ist ein Titan.</p>
              )}
            </section>
          </>
        );
      })()}

      {rewards.length > 0 && (
        <>
          <div className="section-title"><h2>Als Nächstes freischalten</h2><Link href="/buddy/garderobe">Garderobe</Link></div>
          {rewards.map((x) => (
            <div key={`${x.item.slot}${x.item.id}`} className="person" style={{ borderTop: "1px solid var(--line)" }}>
              <div className="avatar-mini" style={{ flexBasis: 64, height: 64, background: "radial-gradient(circle at 50% 30%, rgba(139,124,255,0.35), rgba(0,0,0,0.25))" }}>
                <ItemThumb item={x.item} avatar={b.avatar} base={g.equipped} size={64} level={s.level} />
              </div>
              <div className="meta">
                <div className="row between">
                  <span className="name">{x.item.name}</span>
                  <span className="tiny" style={{ color: "var(--xp)", fontWeight: 650 }}>{x.progress}</span>
                </div>
                <div className="sub">{x.text}</div>
                <div className="meter-track" style={{ height: 5, marginTop: 8 }}>
                  <div className="meter-fill" style={{ width: `${x.pct * 100}%`, background: "var(--xp)" }} />
                </div>
              </div>
            </div>
          ))}
        </>
      )}

      <button className="btn ghost" style={{ marginTop: 20 }} onClick={() => setEditing(true)}>
        <Icon name="edit" size={18} /> {b.buddyName} anpassen
      </button>
      <BottomNav />
    </main>
  );
}

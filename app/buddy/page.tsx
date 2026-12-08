"use client";

import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { ITEMS } from "@/convex/cosmetics";
import { moodText, xpForLevel } from "@/convex/gamification";
import BottomNav from "@/components/BottomNav";
import BuddyAvatar from "@/components/BuddyAvatar";
import BuddyCreator from "@/components/BuddyCreator";
import BuddyStage from "@/components/BuddyStage";
import Celebration from "@/components/Celebration";
import ItemThumb from "@/components/ItemThumb";
import { useGame, useNewUnlocks } from "@/lib/game";

function XpRing({ level, pct }: { level: number; pct: number }) {
  const r = 27;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring-wrap" aria-label={`Level ${level}, ${Math.round(pct * 100)} % zum nächsten Level`}>
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} stroke="rgba(0,0,0,0.35)" strokeWidth="7" fill="rgba(19,17,58,0.55)" />
        <circle
          cx="32"
          cy="32"
          r={r}
          stroke="var(--xp)"
          strokeWidth="7"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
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

  // Nächstes Training laut Plan
  const doneInPlan = plan ? g.workouts.filter((w: any) => w.planId === plan._id).length : 0;
  const nextIndex = plan ? doneInPlan % plan.days.length : 0;
  const nextDay = plan?.days[nextIndex];

  // Nächste Belohnungen: Erfolg mit dem größten Fortschritt + nächstes Level-Item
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
    achItem && {
      item: achItem.item,
      text: `${achItem.ach!.title}: ${achItem.ach!.description}`,
      progress: `${achItem.ach!.current}/${achItem.ach!.target}`,
      pct: achItem.ach!.current / achItem.ach!.target,
    },
    lvlItem && {
      item: lvlItem,
      text: `Ab Level ${(lvlItem.unlock as any).level}`,
      progress: `noch ${Math.max(0, xpForLevel((lvlItem.unlock as any).level) - s.totalXp)} XP`,
      pct: Math.min(1, s.totalXp / xpForLevel((lvlItem.unlock as any).level)),
    },
  ].filter(Boolean) as { item: any; text: string; progress: string; pct: number }[];

  const totalUnlockable = ITEMS.filter((i) => !("free" in i.unlock)).length;
  const doneAch = g.achievements.filter((a) => a.done).length;

  return (
    <main className="shell">
      {news.hasNews && (
        <Celebration
          avatar={b.avatar}
          equipped={g.equipped}
          levelUp={news.levelUp}
          items={news.newItems}
          achievements={news.newAchievements}
          onClose={news.markSeen}
          onWardrobe={() => {
            news.markSeen();
            router.push("/buddy/garderobe");
          }}
        />
      )}

      <div className="home-stage">
        <BuddyStage stage={g.equipped.stage} height={440}>
          <div className="stage-top">
            <XpRing level={s.level} pct={xpPct} />
            <div style={{ textAlign: "center", flex: 1 }}>
              <div className="display" style={{ fontSize: 26, fontWeight: 800, textShadow: "0 2px 12px rgba(0,0,0,0.45)" }}>{b.buddyName}</div>
              <div className="level-pill" style={{ marginTop: 4, paddingLeft: 12 }}>{s.levelTitle}</div>
            </div>
            <Link href="/buddy/garderobe" className="btn small secondary" aria-label="Garderobe öffnen" style={{ minHeight: 46, width: 46, padding: 0 }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 6a2 2 0 1 0-2-2M12 6v2l9 6.5c.8.6.4 1.5-.5 1.5h-17c-.9 0-1.3-.9-.5-1.5L12 8" />
              </svg>
            </Link>
          </div>
          <div className="speech-wrap" style={{ top: 92 }}>
            <div className="speech">{moodText(s.mood, b.buddyName)}</div>
          </div>
          <div style={{ marginBottom: 4 }}>
            <BuddyAvatar avatar={b.avatar} equipped={g.equipped} mood={s.mood} size={196} />
          </div>
        </BuddyStage>
      </div>

      {b.nudges.length > 0 && (
        <div className="banner info row between">
          <span>
            {b.nudges.map((n: any) => n.from).filter((v: string, i: number, a: string[]) => a.indexOf(v) === i).join(", ")}{" "}
            {b.nudges.length === 1 ? "hat" : "haben"} dich angestupst 💪
          </span>
          <button className="btn small secondary" onClick={() => g.token && markNudges({ token: g.token })}>Danke</button>
        </div>
      )}

      <div className="card" style={{ paddingBottom: 14 }}>
        <div className="meter" style={{ marginTop: 0 }}>
          <div className="meter-head">
            <span>Energie</span>
            <span style={{ color: energyColor }}>{s.energy} %</span>
          </div>
          <div className="meter-track"><div className="meter-fill" style={{ width: `${s.energy}%`, background: energyColor }} /></div>
        </div>
        <div className="meter">
          <div className="meter-head">
            <span>Bis Level {s.level + 1}</span>
            <span style={{ color: "var(--xp)" }}>{s.xpIntoLevel} / {s.xpForNext} XP</span>
          </div>
          <div className="meter-track"><div className="meter-fill" style={{ width: `${xpPct * 100}%`, background: "var(--xp)" }} /></div>
        </div>
      </div>

      {nextDay && (
        <Link href={`/training/${nextIndex}`} className="btn" style={{ marginBottom: 14, flexDirection: "column", gap: 0, minHeight: 66 }}>
          <span>Training starten</span>
          <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.75, fontFamily: "var(--font-figtree)" }}>
            {nextDay.title.split(" · ")[1] ?? nextDay.title} mit {b.buddyName}
          </span>
        </Link>
      )}

      <div className="hud">
        <Link href="/plan" className="cell">
          <div className="k">Wochenziel</div>
          <div className="v" style={{ color: s.weekCount >= s.weekGoal ? "var(--accent)" : undefined }}>{s.weekCount}/{s.weekGoal}</div>
        </Link>
        <div className="cell">
          <div className="k">Serie</div>
          <div className="v" style={{ color: s.weekStreak > 0 ? "var(--energy)" : undefined }}>
            {s.weekStreak > 0 ? `🔥 ${s.weekStreak}` : "0"} <span style={{ fontSize: 14, color: "var(--ink-3)" }}>Wochen</span>
          </div>
        </div>
        <Link href="/buddy/garderobe" className="cell">
          <div className="k">Garderobe</div>
          <div className="v">{g.unlocked.length}<span style={{ fontSize: 15, color: "var(--ink-3)" }}> / {totalUnlockable}</span></div>
        </Link>
        <Link href="/fortschritt" className="cell">
          <div className="k">Erfolge</div>
          <div className="v" style={{ color: "var(--xp)" }}>{doneAch}<span style={{ fontSize: 15, color: "var(--ink-3)" }}> / {g.achievements.length}</span></div>
        </Link>
      </div>

      {rewards.length > 0 && (
        <div className="card raised">
          <h2>Als Nächstes freischalten</h2>
          {rewards.map((x) => (
            <div key={`${x.item.slot}${x.item.id}`} className="person">
              <div className="avatar-mini" style={{ background: "var(--bg-2)", flexBasis: 64, height: 64 }}>
                <ItemThumb item={x.item} avatar={b.avatar} base={g.equipped} size={64} />
              </div>
              <div className="meta">
                <div className="row between">
                  <span className="name">{x.item.name}</span>
                  <span className="tiny" style={{ color: "var(--xp)", fontWeight: 700 }}>{x.progress}</span>
                </div>
                <div className="sub">{x.text}</div>
                <div className="meter-track" style={{ height: 7, marginTop: 6 }}>
                  <div className="meter-fill" style={{ width: `${x.pct * 100}%`, background: "var(--xp)" }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <button className="btn ghost" onClick={() => setEditing(true)}>Aussehen ändern</button>
      <BottomNav />
    </main>
  );
}

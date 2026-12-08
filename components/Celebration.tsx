"use client";

import { useMemo } from "react";
import type { Achievement, Equipped, Item } from "@/convex/cosmetics";
import { levelTitle } from "@/convex/gamification";
import BuddyAvatar, { Avatar, EVOLUTIONS } from "./BuddyAvatar";
import BuddyStage from "./BuddyStage";
import Medal from "./Medal";
import { ACHIEVEMENT_ICONS } from "./Icon";

const COLORS = ["#FFD23F", "#3DF2B0", "#FF7A5C", "#7FD8FF", "#B9A6FF", "#FFFFFF"];

function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        dur: 2.2 + Math.random() * 1.8,
        color: COLORS[i % COLORS.length],
        rot: Math.random() * 360,
        w: 6 + Math.random() * 6,
      })),
    [],
  );
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p, i) => (
        <i
          key={i}
          style={{
            left: `${p.left}%`,
            background: p.color,
            width: p.w,
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
            transform: `rotate(${p.rot}deg)`,
          }}
        />
      ))}
    </div>
  );
}

/** Vollbild-Feier für Level-Ups, Erfolge und freigeschaltete Ausrüstung. */
export default function Celebration({
  avatar,
  equipped,
  levelUp,
  level,
  items,
  achievements,
  onClose,
  onWardrobe,
}: {
  avatar?: Avatar;
  equipped: Equipped;
  levelUp: number | null;
  level?: number;
  items: Item[];
  achievements: Achievement[];
  onClose: () => void;
  onWardrobe?: () => void;
}) {
  // Vorschau: Buddy trägt direkt das erste neue Teil
  const preview = { ...equipped };
  for (const it of items) (preview as any)[it.slot] = it.id;

  const evolved = levelUp ? EVOLUTIONS.find((e) => e.from === levelUp && e.stage > 1) : undefined;
  const title = evolved ? `Evolution: ${evolved.name}!` : levelUp ? `Level ${levelUp}!` : achievements.length ? "Erfolg geschafft!" : "Neu freigeschaltet!";
  const sub = evolved
    ? `Level ${levelUp} erreicht – dein Buddy hat sich weiterentwickelt und ist jetzt „${levelTitle(levelUp!)}“.`
    : levelUp
    ? `Du bist jetzt „${levelTitle(levelUp)}“.`
    : achievements.length
      ? achievements.map((a) => a.title).join(", ")
      : "Schau gleich in deiner Garderobe vorbei.";

  return (
    <div className="celebrate" role="dialog" aria-modal="true" aria-label={title}>
      <Confetti />
      <div className="box" style={{ position: "relative" }}>
        <div className="rays" aria-hidden />
        <BuddyStage stage={preview.stage} height={260}>
          <div style={{ marginBottom: -6 }}>
            <BuddyAvatar avatar={avatar} equipped={preview} mood="top" size={170} level={levelUp ?? level ?? 1} />
          </div>
        </BuddyStage>
        <h1 style={{ marginTop: 18 }}>{title}</h1>
        <p className="muted" style={{ marginBottom: 4 }}>{sub}</p>
        {achievements.length > 0 && (
          <div className="row" style={{ justifyContent: "center", gap: 14, margin: "14px 0 4px", flexWrap: "wrap" }}>
            {achievements.map((a) => (
              <div key={a.id} style={{ width: 96 }}>
                <Medal icon={ACHIEVEMENT_ICONS[a.id] ?? "star"} done size={64} />
                <div className="tiny" style={{ color: "var(--ink)", fontWeight: 650 }}>{a.title}</div>
              </div>
            ))}
          </div>
        )}
        {items.length > 0 && (
          <>
            <p className="small" style={{ marginTop: 14, marginBottom: 0, fontWeight: 700 }}>Neu in deiner Garderobe</p>
            <div className="unlock-list">
              {items.map((i) => (
                <span key={`${i.slot}${i.id}`}>{i.name}</span>
              ))}
            </div>
          </>
        )}
        <div className="stack" style={{ marginTop: items.length ? 0 : 18 }}>
          {items.length > 0 && onWardrobe && (
            <button className="btn" onClick={onWardrobe}>
              Zur Garderobe
            </button>
          )}
          <button className={`btn ${items.length && onWardrobe ? "ghost" : ""}`} onClick={onClose}>
            Weiter
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import type { Equipped, Item } from "@/convex/cosmetics";
import { THEMES } from "@/convex/cosmetics";
import BuddyAvatar, { Avatar } from "./BuddyAvatar";
import BuddyStage from "./BuddyStage";

/** Kleine Vorschau eines Items: Buddy trägt es, Bühnen und Farben werden direkt gezeigt. */
export default function ItemThumb({ item, avatar, base, size = 76, level = 1 }: { item: Item; avatar?: Avatar; base: Equipped; size?: number; level?: number }) {
  if (item.slot === "theme") {
    const t = THEMES[item.id];
    return (
      <div style={{ width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            width: size * 0.58,
            height: size * 0.58,
            borderRadius: "50%",
            background: t?.accent,
            boxShadow: `0 0 22px rgba(${t?.glow}, 0.6), inset 0 -6px 0 rgba(0,0,0,0.2)`,
          }}
        />
      </div>
    );
  }
  if (item.slot === "stage") {
    return (
      <div style={{ width: size, height: size }}>
        <BuddyStage stage={item.id} height={size}>
          <div style={{ marginBottom: -2 }}>
            <BuddyAvatar avatar={avatar} equipped={{ ...base, stage: item.id }} mood="gut" size={size * 0.46} animate={false} level={level} />
          </div>
        </BuddyStage>
      </div>
    );
  }
  // Auf die Körperstelle zoomen, an der das Item sitzt (Koordinaten relativ zur Figur)
  const eq = { ...base, [item.slot]: item.id };
  const focus: Record<string, [number, number]> = {
    head: [0.5, 0.2],
    shoes: [0.5, 0.9],
    top: [0.5, 0.53],
    sonnenbrille: [0.5, 0.27],
    medaille: [0.5, 0.55],
    hantel: [0.72, 0.66],
    schweissbaender: [0.5, 0.6],
  };
  const zoom: Record<string, number> = { head: 1.6, shoes: 2, top: 1.05, sonnenbrille: 1.9, medaille: 1.6, hantel: 1.3, schweissbaender: 1.05 };
  const key = item.slot === "accessory" ? item.id : item.slot;
  const [fx, fy] = focus[key] ?? [0.5, 0.5];
  const k = zoom[key] ?? 1.2;
  const w = size * 0.8;
  const h = w * 1.25;
  return (
    <div style={{ width: size, height: size, overflow: "hidden", position: "relative" }}>
      <div
        style={{
          position: "absolute",
          left: size / 2 - fx * w,
          top: size / 2 - fy * h,
          width: w,
          height: h,
          transformOrigin: `${fx * 100}% ${fy * 100}%`,
          transform: `scale(${k})`,
        }}
      >
        <BuddyAvatar avatar={avatar} equipped={eq} mood="gut" size={w} animate={false} level={level} />
      </div>
    </div>
  );
}

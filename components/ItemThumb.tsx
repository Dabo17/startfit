"use client";

import type { Equipped, Item } from "@/convex/cosmetics";
import { THEMES } from "@/convex/cosmetics";
import BuddyAvatar, { Avatar } from "./BuddyAvatar";
import BuddyStage from "./BuddyStage";

/** Kleine Vorschau eines Items: Buddy trägt es, Bühnen und Farben werden direkt gezeigt. */
export default function ItemThumb({ item, avatar, base, size = 76 }: { item: Item; avatar?: Avatar; base: Equipped; size?: number }) {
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
            <BuddyAvatar avatar={avatar} equipped={{ ...base, stage: item.id }} mood="gut" size={size * 0.46} animate={false} />
          </div>
        </BuddyStage>
      </div>
    );
  }
  // Kopf und Extras: auf den Oberkörper zoomen, Schuhe: auf die Füße
  const eq = { ...base, [item.slot]: item.id };
  const zoom = item.slot === "shoes" ? { scale: 1.9, y: "-62%" } : item.slot === "head" ? { scale: 1.7, y: "18%" } : { scale: 1.25, y: "6%" };
  return (
    <div style={{ width: size, height: size, overflow: "hidden", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div style={{ transform: `translateY(${zoom.y}) scale(${zoom.scale})`, transformOrigin: "50% 100%" }}>
        <BuddyAvatar avatar={avatar} equipped={eq} mood="gut" size={size * 0.78} animate={false} />
      </div>
    </div>
  );
}

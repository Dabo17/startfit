"use client";

import Link from "next/link";
import { useMutation } from "convex/react";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/convex/_generated/api";
import { Equipped, ITEMS, Item, SLOT_LABELS, Slot, itemKey, requirementText } from "@/convex/cosmetics";
import BottomNav from "@/components/BottomNav";
import BuddyAvatar from "@/components/BuddyAvatar";
import BuddyStage from "@/components/BuddyStage";
import ItemThumb from "@/components/ItemThumb";
import Icon from "@/components/Icon";
import { applyTheme } from "@/components/ThemeApplier";
import { useGame } from "@/lib/game";

const SLOTS: Slot[] = ["head", "top", "shoes", "accessory", "stage", "theme"];

export default function Wardrobe() {
  const g = useGame();
  const save = useMutation(api.social.saveEquipped);
  const [slot, setSlot] = useState<Slot>("head");
  const [draft, setDraft] = useState<Equipped | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [seenKeys, setSeenKeys] = useState<string[] | null>(null);

  const equipped = draft ?? g.equipped;
  const unlockedKeys = useMemo(() => new Set(g.unlocked.map(itemKey)), [g.unlocked]);
  const isOpen = (i: Item) => "free" in i.unlock || unlockedKeys.has(itemKey(i));

  // "NEU"-Markierung: Items, die seit dem letzten Garderoben-Besuch freigeschaltet wurden
  const storageKey = g.buddy ? `startfit_wardrobe_${g.buddy.id}` : null;
  useEffect(() => {
    if (!storageKey || g.loading) return;
    let prev: string[] | null = null;
    try {
      prev = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    } catch {}
    setSeenKeys(prev ?? [...unlockedKeys]);
    try {
      localStorage.setItem(storageKey, JSON.stringify([...unlockedKeys]));
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, g.loading]);
  const isNew = (i: Item) => !!seenKeys && unlockedKeys.has(itemKey(i)) && !seenKeys.includes(itemKey(i));

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  if (g.loading || !g.buddy) {
    return (
      <main className="shell">
        <div className="center-screen"><div className="spinner" aria-hidden /></div>
        <BottomNav />
      </main>
    );
  }

  async function equip(item: Item) {
    if (!isOpen(item)) {
      setToast(`Noch gesperrt: ${requirementText(item, g.achievements)}`);
      return;
    }
    const next = { ...equipped, [item.slot]: item.id } as Equipped;
    setDraft(next);
    if (item.slot === "theme") applyTheme(item.id);
    try {
      await save({ token: g.token!, equipped: next });
    } catch (e) {
      console.error(e);
      setToast("Speichern hat nicht geklappt.");
    }
  }

  const items = ITEMS.filter((i) => i.slot === slot);
  const openCount = ITEMS.filter(isOpen).length;

  return (
    <main className="shell">
      {toast && <div className="toast" role="status">{toast}</div>}
      <div className="topbar">
        <Link href="/buddy" className="back">Zurück zu {g.buddy.buddyName}</Link>
        <span className="badge xp">{openCount} / {ITEMS.length}</span>
      </div>
      <h1>Garderobe</h1>

      <div style={{ position: "sticky", top: 8, zIndex: 3, marginBottom: 6 }}>
        <BuddyStage stage={equipped.stage} height={260}>
          <div style={{ marginBottom: 2 }}>
            <BuddyAvatar avatar={g.buddy.avatar} equipped={equipped} mood="top" size={158} level={g.stats.level} />
          </div>
        </BuddyStage>
      </div>

      <div className="slot-tabs" role="tablist">
        {SLOTS.map((sl) => (
          <button key={sl} role="tab" aria-selected={slot === sl} className={slot === sl ? "selected" : ""} onClick={() => setSlot(sl)}>
            {SLOT_LABELS[sl]}
            {ITEMS.some((i) => i.slot === sl && isNew(i)) && <span className="new-dot" aria-label="neu" />}
          </button>
        ))}
      </div>

      <div className="item-grid">
        {items.map((item) => {
          const open = isOpen(item);
          const on = equipped[item.slot] === item.id;
          return (
            <button
              key={itemKey(item)}
              className={`item ${on ? "on" : ""} ${open ? "" : "locked"}`}
              onClick={() => equip(item)}
              aria-pressed={on}
              aria-label={`${item.name}${open ? "" : ", gesperrt"}`}
            >
              {isNew(item) && <span className="tag-new">Neu</span>}
              {!open && <span className="lock" aria-hidden><Icon name="lock" size={14} /></span>}
              <div className="thumb">
                <ItemThumb item={item} avatar={g.buddy!.avatar} base={equipped} size={76} level={g.stats.level} />
              </div>
              <div className="nm">{item.name}</div>
              <div className="req">{on ? "Angelegt" : open ? "Freigeschaltet" : requirementText(item, g.achievements)}</div>
            </button>
          );
        })}
      </div>
      <p className="tiny" style={{ marginTop: 14 }}>
        Neue Teile schaltest du über Level und Erfolge frei. Deine Freunde sehen deinen Buddy mit allem, was du trägst.
      </p>
      <BottomNav />
    </main>
  );
}

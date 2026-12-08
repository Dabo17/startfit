"use client";

import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "@/convex/_generated/api";
import { getToken } from "@/lib/session";
import BuddyAvatar, { ACCENTS, Avatar, CHASSIS, CHASSIS_NAMES, DEFAULT_AVATAR, EVOLUTIONS, GLOWS, MODULES } from "./BuddyAvatar";
import BuddyStage from "./BuddyStage";
import type { Equipped } from "@/convex/cosmetics";

export default function BuddyCreator({
  initialName,
  initialAvatar,
  equipped,
  level = 1,
  onDone,
  onCancel,
}: {
  initialName?: string;
  initialAvatar?: Avatar;
  equipped?: Equipped;
  level?: number;
  onDone?: () => void;
  onCancel?: () => void;
}) {
  const save = useMutation(api.social.saveBuddy);
  const [name, setName] = useState(initialName ?? "");
  const [avatar, setAvatar] = useState<Avatar>(initialAvatar ?? DEFAULT_AVATAR);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (patch: Partial<Avatar>) => setAvatar((a) => ({ ...a, ...patch }));

  async function submit() {
    if (name.trim().length < 2) {
      setError("Gib deinem Buddy einen Namen (mind. 2 Zeichen).");
      return;
    }
    setSaving(true);
    try {
      await save({ token: getToken() ?? "", buddyName: name.trim(), avatar });
      onDone?.();
    } catch (e) {
      console.error(e);
      setError("Speichern hat nicht geklappt. Bitte nochmal versuchen.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      {onCancel && (
        <div className="topbar">
          <button className="back" onClick={onCancel}>← Abbrechen</button>
        </div>
      )}
      <h1>{initialName ? "Aussehen ändern" : "Dein Trainingspartner"}</h1>
      {!initialName && (
        <p className="muted">
          Dein Buddy läuft mit deiner Energie. Jedes Training gibt ihm XP – mit steigendem Level entwickelt er sich weiter
          ({EVOLUTIONS.map((e) => e.name).join(" → ")}) und schaltet Ausrüstung, Bühnen und App-Farben frei.
        </p>
      )}

      <div style={{ position: "sticky", top: 8, zIndex: 3, marginBottom: 12 }}>
        <BuddyStage stage={equipped?.stage ?? "studio"} height={250}>
          <div style={{ marginBottom: 2 }}>
            <BuddyAvatar avatar={avatar} equipped={equipped} mood="start" size={150} level={level} />
          </div>
        </BuddyStage>
      </div>

      <div className="card">
        <label className="field-label" htmlFor="buddyname" style={{ marginTop: 0 }}>Name</label>
        <input
          id="buddyname"
          className="text-input"
          placeholder="z. B. Nova, Bolt, Atlas …"
          maxLength={20}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
        />
        {error && <div className="field-error">{error}</div>}

        <span className="field-label">Gehäuse</span>
        <div className="swatches" role="radiogroup" aria-label="Gehäuse">
          {CHASSIS.map((c, i) => (
            <button key={c} role="radio" aria-checked={avatar.skin === i} aria-label={CHASSIS_NAMES[i]} title={CHASSIS_NAMES[i]} className={`swatch ${avatar.skin === i ? "selected" : ""}`} style={{ background: c }} onClick={() => set({ skin: i })} />
          ))}
        </div>

        <span className="field-label">Kopf-Modul</span>
        <div className="seg" role="radiogroup" aria-label="Kopf-Modul">
          {MODULES.map((s, i) => (
            <button key={s} role="radio" aria-checked={avatar.hair === i} className={avatar.hair === i ? "selected" : ""} onClick={() => set({ hair: i })}>{s}</button>
          ))}
        </div>

        <span className="field-label">Leuchtfarbe</span>
        <div className="swatches" role="radiogroup" aria-label="Leuchtfarbe">
          {GLOWS.map((c, i) => (
            <button key={c} role="radio" aria-checked={avatar.hairColor === i} aria-label={`Leuchtfarbe ${i + 1}`} className={`swatch ${avatar.hairColor === i ? "selected" : ""}`} style={{ background: c }} onClick={() => set({ hairColor: i })} />
          ))}
        </div>

        <span className="field-label">Akzentfarbe</span>
        <div className="swatches" role="radiogroup" aria-label="Akzentfarbe">
          {ACCENTS.map((c, i) => (
            <button key={c} role="radio" aria-checked={avatar.shirt === i} aria-label={`Akzentfarbe ${i + 1}`} className={`swatch ${avatar.shirt === i ? "selected" : ""}`} style={{ background: c }} onClick={() => set({ shirt: i })} />
          ))}
        </div>
      </div>

      <button className="btn" onClick={submit} disabled={saving}>
        {saving ? "Wird gespeichert …" : initialName ? "Speichern" : `${name.trim() || "Buddy"} erstellen`}
      </button>
    </div>
  );
}

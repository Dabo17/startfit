"use client";

import { useEffect, useMemo, useState } from "react";
import { EXERCISES, Exercise, Group, Location, allowedEquipment } from "@/convex/exercises";
import Icon from "./Icon";

export const GROUP_LABELS: Record<Group, string> = {
  brust: "Brust",
  ruecken: "Rücken",
  schultern: "Schultern",
  bizeps: "Bizeps",
  trizeps: "Trizeps",
  beine: "Beine",
  po: "Po",
  bauch: "Bauch",
  mobil: "Mobilität",
  cardio: "Ausdauer",
};

const EQUIP_LABEL = { gym: "Studio", dumbbell: "Kurzhanteln", bodyweight: "Ohne Geräte" } as const;

/** Bottom-Sheet zum Hinzufügen oder Tauschen einer Übung. */
export default function ExercisePicker({
  location,
  title,
  presetGroup,
  exclude,
  onPick,
  onClose,
}: {
  location?: Location;
  title: string;
  presetGroup?: Group;
  exclude: string[];
  onPick: (ex: Exercise) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<Group | "alle">(presetGroup ?? "alle");
  const [onlyFit, setOnlyFit] = useState(!!location);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const list = useMemo(() => {
    const allowed = location ? allowedEquipment(location) : null;
    const term = q.trim().toLowerCase();
    return EXERCISES.filter(
      (e) =>
        (group === "alle" || e.group === group) &&
        (!onlyFit || !allowed || allowed.includes(e.equipment)) &&
        (!term || e.name.toLowerCase().includes(term) || e.muscles.toLowerCase().includes(term)),
    );
  }, [q, group, onlyFit, location]);

  const groups = Object.keys(GROUP_LABELS) as Group[];

  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" aria-hidden />
        <div className="row between" style={{ marginBottom: 10 }}>
          <h2 style={{ margin: 0 }}>{title}</h2>
          <button className="btn small ghost" onClick={onClose}>Schließen</button>
        </div>
        <input
          className="text-input"
          placeholder="Übung oder Muskel suchen, z. B. Rücken"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          autoFocus
        />
        <div className="slot-tabs" style={{ marginTop: 8 }}>
          <button className={group === "alle" ? "selected" : ""} onClick={() => setGroup("alle")}>Alle</button>
          {groups.map((g) => (
            <button key={g} className={group === g ? "selected" : ""} onClick={() => setGroup(g)}>
              {GROUP_LABELS[g]}
            </button>
          ))}
        </div>
        {location && (
          <div className="switch-row" style={{ paddingTop: 0 }}>
            <span className="small muted">Nur Übungen für deinen Trainingsort</span>
            <button className={`switch ${onlyFit ? "on" : ""}`} role="switch" aria-checked={onlyFit} aria-label="Nur passende Übungen" onClick={() => setOnlyFit(!onlyFit)} />
          </div>
        )}
        <div className="sheet-list">
          {list.length === 0 && <p className="muted small">Keine Übung gefunden. Probier einen anderen Suchbegriff oder eine andere Muskelgruppe.</p>}
          {list.map((e) => {
            const taken = exclude.includes(e.id);
            return (
              <button key={e.id} className="pick-row" disabled={taken} onClick={() => onPick(e)}>
                <div style={{ flex: 1, textAlign: "left" }}>
                  <div className="ex-name">
                    {e.name} {e.advanced && <span className="badge warn" style={{ marginLeft: 4 }}>Fortgeschritten</span>}
                  </div>
                  <div className="tiny">
                    {e.muscles} · {EQUIP_LABEL[e.equipment]}
                  </div>
                </div>
                <span className={`pick-add ${taken ? "done" : ""}`} aria-hidden><Icon name={taken ? "check" : "plus"} size={18} stroke={2.6} /></span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

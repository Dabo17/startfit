"use client";

import Link from "next/link";
import { useState } from "react";
import { EXERCISE_BY_ID, Group, Location } from "@/convex/exercises";
import { REPS_OPTIONS, defaultsFor, estimateDayMinutes, formatMinutes, Goal } from "@/convex/planLogic";
import ExercisePicker, { GROUP_LABELS } from "./ExercisePicker";
import Icon from "./Icon";

export type EditExercise = { exerciseId: string; sets: number; reps: string; why?: string };
export type EditDay = { title: string; focus?: string; exercises: EditExercise[] };

type PickerState = { mode: "add" } | { mode: "swap"; index: number; group: Group } | null;

/**
 * Editor für Trainingspläne: Tage anlegen/umbenennen/löschen, Übungen hinzufügen,
 * tauschen, verschieben und entfernen, Sätze und Wiederholungen anpassen.
 */
export default function PlanEditor({
  initialDays,
  initialName,
  location,
  goal,
  saving,
  error,
  saveLabel,
  onSave,
  onCancel,
}: {
  initialDays: EditDay[];
  initialName?: string;
  location?: Location;
  goal?: Goal;
  saving?: boolean;
  error?: string | null;
  saveLabel: string;
  onSave: (name: string, days: EditDay[]) => void;
  onCancel: () => void;
}) {
  const [days, setDays] = useState<EditDay[]>(initialDays.length ? initialDays : [{ title: "Tag 1", exercises: [] }]);
  const [name, setName] = useState(initialName ?? "");
  const [active, setActive] = useState(0);
  const [picker, setPicker] = useState<PickerState>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const day = days[Math.min(active, days.length - 1)];
  const di = Math.min(active, days.length - 1);

  function updateDay(patch: Partial<EditDay>) {
    setDays((prev) => prev.map((d, i) => (i === di ? { ...d, ...patch } : d)));
    setLocalError(null);
  }
  function updateEx(index: number, patch: Partial<EditExercise>) {
    updateDay({ exercises: day.exercises.map((e, i) => (i === index ? { ...e, ...patch } : e)) });
  }
  function move(index: number, dir: -1 | 1) {
    const j = index + dir;
    if (j < 0 || j >= day.exercises.length) return;
    const list = [...day.exercises];
    [list[index], list[j]] = [list[j], list[index]];
    updateDay({ exercises: list });
  }
  function remove(index: number) {
    updateDay({ exercises: day.exercises.filter((_, i) => i !== index) });
  }
  function addDay() {
    if (days.length >= 7) return;
    setDays([...days, { title: `Tag ${days.length + 1}`, exercises: [] }]);
    setActive(days.length);
  }
  function removeDay() {
    if (days.length <= 1) return;
    setDays(days.filter((_, i) => i !== di));
    setActive(Math.max(0, di - 1));
  }
  function save() {
    const empty = days.findIndex((d) => d.exercises.length === 0);
    if (empty >= 0) {
      setActive(empty);
      setLocalError(`„${days[empty].title || `Tag ${empty + 1}`}“ hat noch keine Übung. Füge eine hinzu oder lösche den Tag.`);
      return;
    }
    onSave(name, days);
  }

  const est = estimateDayMinutes(day.exercises);

  return (
    <div style={{ paddingBottom: 96 }}>
      {picker && (
        <ExercisePicker
          location={location}
          title={picker.mode === "add" ? "Übung hinzufügen" : "Übung tauschen"}
          presetGroup={picker.mode === "swap" ? picker.group : undefined}
          exclude={day.exercises.map((e) => e.exerciseId)}
          onClose={() => setPicker(null)}
          onPick={(ex) => {
            const d = defaultsFor(ex.id, goal);
            if (picker.mode === "add") updateDay({ exercises: [...day.exercises, { exerciseId: ex.id, ...d }] });
            else {
              const old = day.exercises[picker.index];
              updateEx(picker.index, { exerciseId: ex.id, why: undefined, sets: old.sets, reps: ex.category === EXERCISE_BY_ID[old.exerciseId]?.category ? old.reps : d.reps });
            }
            setPicker(null);
          }}
        />
      )}

      <label className="field-label" htmlFor="planname" style={{ marginTop: 0 }}>Name des Plans</label>
      <input id="planname" className="text-input" maxLength={40} placeholder="z. B. Mein Push-Pull-Plan" value={name} onChange={(e) => setName(e.target.value)} />

      <div className="day-tabs" role="tablist" style={{ marginTop: 16 }}>
        {days.map((d, i) => (
          <button key={i} role="tab" aria-selected={i === di} className={`day-tab ${i === di ? "active" : ""}`} onClick={() => setActive(i)}>
            {d.title.split(" · ")[0] || `Tag ${i + 1}`}
            <span className="tiny" style={{ marginLeft: 6, color: i === di ? "inherit" : undefined, opacity: 0.7 }}>{d.exercises.length}</span>
          </button>
        ))}
        {days.length < 7 && (
          <button className="day-tab" onClick={addDay} aria-label="Trainingstag hinzufügen">+ Tag</button>
        )}
      </div>

      <div className="card raised">
        <div className="row" style={{ gap: 8, marginBottom: 6 }}>
          <input
            className="text-input"
            aria-label="Name des Trainingstags"
            value={day.title}
            maxLength={60}
            onChange={(e) => updateDay({ title: e.target.value })}
            style={{ fontWeight: 700 }}
          />
          {days.length > 1 && (
            <button className="btn small danger" onClick={removeDay} aria-label="Diesen Tag löschen" style={{ minHeight: 52 }}>
              Löschen
            </button>
          )}
        </div>
        <p className="tiny" style={{ margin: "0 0 4px" }}>
          {day.exercises.length} Übungen · ca. {formatMinutes(Math.max(est, 1))}
        </p>

        {day.exercises.length === 0 && (
          <div className="empty-day">
            <p className="muted small" style={{ margin: 0 }}>Noch leer. Füge die erste Übung hinzu.</p>
          </div>
        )}

        {day.exercises.map((e, i) => {
          const ex = EXERCISE_BY_ID[e.exerciseId];
          if (!ex) return null;
          const options = REPS_OPTIONS.includes(e.reps) ? REPS_OPTIONS : [e.reps, ...REPS_OPTIONS];
          return (
            <div key={`${e.exerciseId}-${i}`} className="edit-row">
              <div className="row between" style={{ alignItems: "flex-start" }}>
                <div style={{ minWidth: 0 }}>
                  <Link href={`/uebung/${ex.id}`} className="ex-name" style={{ display: "block" }}>{ex.name}</Link>
                  <div className="tiny">{GROUP_LABELS[ex.group]} · {ex.muscles}</div>
                </div>
                <div className="icon-row">
                  <button className="icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`${ex.name} nach oben`}><Icon name="up" size={18} /></button>
                  <button className="icon-btn" onClick={() => move(i, 1)} disabled={i === day.exercises.length - 1} aria-label={`${ex.name} nach unten`}><Icon name="down" size={18} /></button>
                  <button className="icon-btn" onClick={() => setPicker({ mode: "swap", index: i, group: ex.group })} aria-label={`${ex.name} tauschen`}><Icon name="swap" size={17} /></button>
                  <button className="icon-btn danger" onClick={() => remove(i)} aria-label={`${ex.name} entfernen`}><Icon name="trash" size={17} /></button>
                </div>
              </div>
              <div className="row" style={{ marginTop: 10, gap: 8 }}>
                <div className="stepper" aria-label="Sätze">
                  <button onClick={() => updateEx(i, { sets: Math.max(1, e.sets - 1) })} aria-label="Einen Satz weniger"><Icon name="minus" size={18} /></button>
                  <span>{e.sets} {e.sets === 1 ? "Satz" : "Sätze"}</span>
                  <button onClick={() => updateEx(i, { sets: Math.min(10, e.sets + 1) })} aria-label="Einen Satz mehr"><Icon name="plus" size={18} /></button>
                </div>
                <select className="select" value={e.reps} onChange={(ev) => updateEx(i, { reps: ev.target.value })} aria-label="Wiederholungen oder Dauer">
                  {options.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
            </div>
          );
        })}

        <button className="btn secondary" style={{ marginTop: 14 }} onClick={() => setPicker({ mode: "add" })} disabled={day.exercises.length >= 20}>
          <Icon name="plus" size={18} /> Übung hinzufügen
        </button>
      </div>

      {(localError || error) && <div className="banner">{localError || error}</div>}

      <div className="save-bar">
        <div className="save-inner">
          <button className="btn ghost" onClick={onCancel} style={{ flex: 1 }}>Abbrechen</button>
          <button className="btn" onClick={save} disabled={saving} style={{ flex: 2 }}>
            {saving ? "Wird gespeichert …" : saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

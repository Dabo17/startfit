"use client";

import Link from "next/link";
import BuddyAvatar from "@/components/BuddyAvatar";
import BuddyStage from "@/components/BuddyStage";
import Icon from "@/components/Icon";

// Öffentliche Startseite. Angemeldete Nutzer leitet der AuthGate direkt weiter.
export default function Home() {
  return (
    <main className="shell no-nav">
      <BuddyStage stage="strand" height={360}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 0, marginBottom: 2 }}>
          <div style={{ marginRight: -28, transform: "translateY(6px)" }}>
            <BuddyAvatar avatar={{ skin: 0, hair: 1, hairColor: 1, shirt: 1 }} equipped={{ head: "none", top: "tee", shoes: "standard", accessory: "none" }} mood="gut" size={120} level={1} />
          </div>
          <BuddyAvatar avatar={{ skin: 3, hair: 2, hairColor: 0, shirt: 0 }} equipped={{ head: "none", top: "tee", shoes: "neon", accessory: "none" }} mood="top" size={170} level={8} />
          <div style={{ marginLeft: -28, transform: "translateY(6px)" }}>
            <BuddyAvatar avatar={{ skin: 2, hair: 3, hairColor: 3, shirt: 2 }} equipped={{ head: "kopfhoerer", top: "tee", shoes: "standard", accessory: "none" }} mood="gut" size={120} level={5} />
          </div>
        </div>
      </BuddyStage>

      <h1 className="landing-title">
        Trainier nie wieder allein.
        <span className="line2">Dein Buddy wartet schon.</span>
      </h1>
      <p className="muted" style={{ fontSize: 17 }}>
        StartFit baut dir in 3 Minuten einen Trainingsplan, der zu deinem Alltag passt, und erklärt jede Übung. Dein Buddy trainiert mit, entwickelt sich mit jedem Level weiter – vom Proto bis zum Titan – und schaltet Ausrüstung, Bühnen und Farben frei.
      </p>

      <div style={{ margin: "18px 0 22px" }}>
        <div className="feature">
          <span className="ic" style={{ background: "color-mix(in srgb, var(--accent) 16%, transparent)", color: "var(--accent)" }}><Icon name="target" /></span>
          <div>
            <strong>Ein Plan, dem du vertraust</strong>
            <div className="small muted">Ganzkörper oder Split, zu jeder Übung ein „Warum?“ statt Tipp-Chaos.</div>
          </div>
        </div>
        <div className="feature">
          <span className="ic" style={{ background: "color-mix(in srgb, var(--xp) 16%, transparent)", color: "var(--xp)" }}><Icon name="trophy" /></span>
          <div>
            <strong>XP für jedes Training</strong>
            <div className="small muted">Level aufsteigen, Erfolge sammeln, Garderobe füllen.</div>
          </div>
        </div>
        <div className="feature">
          <span className="ic" style={{ background: "color-mix(in srgb, var(--energy) 16%, transparent)", color: "var(--energy)" }}><Icon name="users" /></span>
          <div>
            <strong>Gemeinsam dranbleiben</strong>
            <div className="small muted">Freunde aus deiner Gegend, Wochen-Rangliste und Anstupsen.</div>
          </div>
        </div>
      </div>

      <div className="stack">
        <Link href="/login?modus=registrieren" className="btn">Jetzt starten</Link>
        <Link href="/login" className="btn ghost">Ich habe schon ein Konto</Link>
      </div>
      <p className="footer-note">Ersetzt keine ärztliche Beratung.</p>
    </main>
  );
}

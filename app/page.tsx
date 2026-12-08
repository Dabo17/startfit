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
            <BuddyAvatar avatar={{ skin: 3, hair: 3, hairColor: 0, shirt: 1 }} equipped={{ head: "cap", top: "hoodie", shoes: "neon", accessory: "none" }} mood="gut" size={120} />
          </div>
          <BuddyAvatar avatar={{ skin: 1, hair: 1, hairColor: 2, shirt: 2 }} equipped={{ head: "stirnband", top: "tank", shoes: "standard", accessory: "sonnenbrille" }} mood="top" size={170} />
          <div style={{ marginLeft: -28, transform: "translateY(6px)" }}>
            <BuddyAvatar avatar={{ skin: 0, hair: 2, hairColor: 3, shirt: 4 }} equipped={{ head: "none", top: "trikot", shoes: "goldschuh", accessory: "medaille" }} mood="gut" size={120} />
          </div>
        </div>
      </BuddyStage>

      <h1 className="landing-title">
        Trainier nie wieder allein.
        <span className="line2">Dein Buddy wartet schon.</span>
      </h1>
      <p className="muted" style={{ fontSize: 17 }}>
        StartFit baut dir in 3 Minuten einen Trainingsplan, der zu deinem Alltag passt, und erklärt jede Übung. Dein Buddy
        trainiert mit, levelt auf und schaltet mit dir Outfits, Bühnen und Farben frei.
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

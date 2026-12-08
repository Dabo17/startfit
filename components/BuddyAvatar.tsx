"use client";

// Der Fitness-Buddy: ein schlanker Sport-Roboter mit LED-Visier.
// Er entwickelt sich mit dem Level weiter (Proto → Athlet → Elite → Titan),
// die Laune steuert Augen und Haltung, freigeschaltete Ausrüstung wird angelegt.
import { useId } from "react";
import type { Equipped } from "@/convex/cosmetics";

/** Feldnamen bleiben aus Kompatibilitätsgründen: skin = Gehäuse, hair = Kopf-Modul, hairColor = Leuchtfarbe, shirt = Akzentfarbe */
export type Avatar = { skin: number; hair: number; hairColor: number; shirt: number };
export type BuddyMood = "start" | "top" | "gut" | "muede" | "traurig";

export const CHASSIS = ["#E8EBF4", "#A9B1C6", "#D8C3A2", "#4A4F68", "#2A2650"];
export const CHASSIS_NAMES = ["Keramik", "Titan", "Sand", "Graphit", "Nacht"];
export const MODULES = ["Visier", "Antenne", "Kamm", "Audio"];
export const GLOWS = ["#3DF2B0", "#59D6FF", "#FF5CD6", "#FFB23F", "#B98CFF"];
export const ACCENTS = ["#3DF2B0", "#5C8DFF", "#FF7A5C", "#B98CFF", "#FFD23F"];
// Alte Namen (für bestehende Importe)
export const SKINS = CHASSIS;
export const HAIR_STYLES = MODULES;
export const HAIR_COLORS = GLOWS;
export const SHIRTS = ACCENTS;

export const DEFAULT_AVATAR: Avatar = { skin: 0, hair: 1, hairColor: 0, shirt: 0 };

export const EVOLUTIONS = [
  { stage: 1, name: "Proto", from: 1 },
  { stage: 2, name: "Athlet", from: 3 },
  { stage: 3, name: "Elite", from: 5 },
  { stage: 4, name: "Titan", from: 7 },
];
export function evolutionFor(level: number) {
  let e = EVOLUTIONS[0];
  for (const x of EVOLUTIONS) if (level >= x.from) e = x;
  return e;
}
export function nextEvolution(level: number) {
  return EVOLUTIONS.find((x) => x.from > level) ?? null;
}

const NO_GEAR: Partial<Equipped> = {};
const JOINT = "#17152F";

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}
type P = [number, number];
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const ang = (a: P, b: P) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

export default function BuddyAvatar({
  avatar = DEFAULT_AVATAR,
  mood = "gut",
  equipped = NO_GEAR,
  size = 200,
  animate = true,
  level = 1,
}: {
  avatar?: Avatar;
  mood?: BuddyMood;
  equipped?: Partial<Equipped>;
  size?: number;
  animate?: boolean;
  level?: number;
  accent?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const g = (id: string) => `url(#${id}${uid})`;
  const body = CHASSIS[avatar.skin] ?? CHASSIS[0];
  const dark = avatar.skin >= 3;
  const edge = shade(body, dark ? -30 : -70);
  const glow = GLOWS[avatar.hairColor] ?? GLOWS[0];
  const acc = ACCENTS[avatar.shirt] ?? ACCENTS[0];
  const accDark = shade(acc, -70);
  const stage = evolutionFor(level).stage;

  const top = equipped.top ?? "tee";
  const head = equipped.head ?? "none";
  const shoes = equipped.shoes ?? "standard";
  const extra = equipped.accessory ?? "none";
  const covered = head === "cap" || head === "beanie";
  const tired = mood === "muede" || mood === "traurig";
  const dim = mood === "traurig" ? 0.55 : mood === "muede" ? 0.75 : 1;

  // Haltung: Schulter → Ellbogen → Hand
  const SL: P = [74, 136], SR: P = [166, 136];
  let EL: P = [62, 168], HL: P = [64, 198], ER: P = [178, 168], HR: P = [176, 198];
  if (mood === "top") { EL = [52, 112]; HL = [50, 82]; ER = [188, 112]; HR = [190, 82]; }
  if (mood === "start") { ER = [192, 114]; HR = [200, 86]; }
  if (tired) { EL = [68, 172]; HL = [76, 204]; ER = [172, 172]; HR = [164, 204]; }
  const headTilt = mood === "traurig" ? -6 : mood === "muede" ? 5 : 0;
  const drop = tired ? 4 : 0;
  const cls = animate ? (mood === "top" ? "buddy-bounce" : mood === "start" ? "buddy-wave" : tired ? "" : "buddy-breathe") : "";

  const sleeve = top === "hoodie" ? shade(acc, -35) : top === "goldanzug" ? g("gold") : top === "trikot" ? "#F3F4FA" : top === "tank" ? "#1E1C3C" : null;
  const fullSleeve = top === "hoodie" || top === "goldanzug";

  const arm = (S: P, E: P, H: P, key: string) => (
    <g key={key}>
      <path d={`M${S[0]} ${S[1]} L${E[0]} ${E[1]} L${H[0]} ${H[1]}`} stroke={edge} strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${S[0]} ${S[1]} L${E[0]} ${E[1]} L${H[0]} ${H[1]}`} stroke={body} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${S[0] - 3} ${S[1] - 2} L${E[0] - 3} ${E[1]}`} stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity={dark ? 0.18 : 0.5} />
      {sleeve && top !== "tank" && (
        <path d={fullSleeve ? `M${S[0]} ${S[1]} L${E[0]} ${E[1]} L${lerp(E, H, 0.7).join(" ")}` : `M${S[0]} ${S[1]} L${lerp(S, E, 0.55).join(" ")}`} stroke={sleeve} strokeWidth="19" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      )}
      {top === "trikot" && <path d={`M${lerp(S, E, 0.4).join(" ")} L${lerp(S, E, 0.55).join(" ")}`} stroke={acc} strokeWidth="19" fill="none" />}
      {top === "hoodie" && <path d={`M${lerp(E, H, 0.58).join(" ")} L${lerp(E, H, 0.72).join(" ")}`} stroke={shade(acc, -60)} strokeWidth="19" strokeLinecap="round" fill="none" />}
      <circle cx={E[0]} cy={E[1]} r="5" fill={JOINT} opacity={fullSleeve ? 0 : 0.9} />
      {stage >= 3 && !fullSleeve && (
        <path d={`M${lerp(E, H, 0.15).join(" ")} L${lerp(E, H, 0.7).join(" ")}`} stroke={glow} strokeWidth="2.5" strokeLinecap="round" opacity={0.9 * dim} filter={g("glow")} />
      )}
      {extra === "schweissbaender" && (() => {
        const [x, y] = lerp(E, H, 0.62);
        return <rect x={x - 11} y={y - 5} width="22" height="10" rx="4" fill={acc} stroke={accDark} strokeWidth="1.5" transform={`rotate(${ang(E, H) + 90} ${x} ${y})`} />;
      })()}
      <circle cx={H[0]} cy={H[1]} r="9.5" fill={g("chassis")} stroke={edge} strokeWidth="1.5" />
      <path d={`M${H[0] - 5} ${H[1] + 1} h10`} stroke={edge} strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
    </g>
  );

  const leg = (hip: P, knee: P, ankle: P, key: string) => (
    <g key={key}>
      <path d={`M${hip[0]} ${hip[1]} L${knee[0]} ${knee[1]} L${ankle[0]} ${ankle[1]}`} stroke={edge} strokeWidth="21" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${hip[0]} ${hip[1]} L${knee[0]} ${knee[1]} L${ankle[0]} ${ankle[1]}`} stroke={body} strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={`M${hip[0] - 4} ${hip[1]} L${knee[0] - 4} ${knee[1]}`} stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity={dark ? 0.16 : 0.45} />
      {stage >= 2 ? (
        <rect x={knee[0] - 9} y={knee[1] - 8} width="18" height="16" rx="6" fill={g("acc")} stroke={accDark} strokeWidth="1.5" />
      ) : (
        <circle cx={knee[0]} cy={knee[1]} r="5.5" fill={JOINT} />
      )}
      {stage >= 3 && <path d={`M${knee[0]} ${knee[1] + 10} L${ankle[0]} ${ankle[1] - 6}`} stroke={glow} strokeWidth="2.5" strokeLinecap="round" opacity={0.9 * dim} filter={g("glow")} />}
    </g>
  );

  const shoe = (cx: number, key: string) => {
    const upper = shoes === "goldschuh" ? g("gold") : shoes === "neon" ? "#D4FF3A" : "#F5F6FB";
    const sole = shoes === "goldschuh" ? "#7A4E08" : shoes === "neon" ? "#FF4FD8" : "#2A2748";
    const stripe = shoes === "goldschuh" ? "#FFF4C2" : shoes === "neon" ? "#1A1540" : acc;
    return (
      <g key={key}>
        <path d={`M${cx - 17} 274 L${cx - 17} 266 Q${cx - 17} 256 ${cx - 6} 255 L${cx + 6} 255 Q${cx + 18} 256 ${cx + 18} 268 L${cx + 18} 274 Z`} fill={upper} stroke={shoes === "standard" ? "#BFC3D6" : "rgba(0,0,0,0.25)"} strokeWidth="1.5" />
        <rect x={cx - 19} y="272" width="39" height="7" rx="3.5" fill={sole} />
        {shoes === "neon" && <rect x={cx - 19} y="272" width="39" height="7" rx="3.5" fill="#FF4FD8" filter={g("glow")} opacity="0.8" />}
        <path d={`M${cx - 12} 268 L${cx + 2} 262 L${cx + 13} 266`} stroke={stripe} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${cx - 10} 259 Q${cx - 4} 257 ${cx + 2} 258`} stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
      </g>
    );
  };

  // Augen
  const eyes = (() => {
    const s = { stroke: glow, strokeWidth: 4.5, strokeLinecap: "round" as const, fill: "none" };
    if (extra === "sonnenbrille") return null;
    if (mood === "top")
      return (
        <g {...s}>
          <path d="M99 87 Q106 76 113 87" />
          <path d="M127 87 Q134 76 141 87" />
        </g>
      );
    if (mood === "muede")
      return (
        <g {...s}>
          <path d="M100 85 H112" />
          <path d="M128 85 H140" />
        </g>
      );
    if (mood === "traurig")
      return (
        <g {...s}>
          <path d="M100 88 L112 83" />
          <path d="M128 83 L140 88" />
        </g>
      );
    return (
      <g fill={glow}>
        <rect x="101" y="76" width="10" height="16" rx="5" />
        <rect x="129" y="76" width="10" height="16" rx="5" />
        {mood === "start" && <path d="M113 96 Q120 100 127 96" stroke={glow} strokeWidth="3" fill="none" strokeLinecap="round" />}
      </g>
    );
  })();

  return (
    <svg viewBox="0 0 240 300" width={size} height={(size * 300) / 240} role="img" aria-label={`Fitness-Buddy, Stufe ${evolutionFor(level).name}, Stimmung: ${mood}`} className={cls} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`chassis${uid}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={shade(body, dark ? 40 : 20)} />
          <stop offset="55%" stopColor={body} />
          <stop offset="100%" stopColor={shade(body, dark ? -18 : -45)} />
        </linearGradient>
        <linearGradient id={`visor${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#24204A" />
          <stop offset="100%" stopColor="#07061A" />
        </linearGradient>
        <linearGradient id={`acc${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(acc, 30)} />
          <stop offset="100%" stopColor={shade(acc, -35)} />
        </linearGradient>
        <linearGradient id={`hood${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(acc, -10)} />
          <stop offset="100%" stopColor={shade(acc, -70)} />
        </linearGradient>
        <linearGradient id={`gold${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF4B8" />
          <stop offset="40%" stopColor="#FFCB3D" />
          <stop offset="75%" stopColor="#D88E10" />
          <stop offset="100%" stopColor="#FFD970" />
        </linearGradient>
        <radialGradient id={`aura${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={glow} stopOpacity="0.45" />
          <stop offset="100%" stopColor={glow} stopOpacity="0" />
        </radialGradient>
        <filter id={`glow${uid}`} filterUnits="userSpaceOnUse" x="-40" y="-40" width="320" height="380">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Boden-Schatten */}
      <ellipse cx="120" cy="281" rx="56" ry="7" fill="#000" opacity="0.28" />

      {/* Titan: Aura */}
      {stage >= 4 && (
        <g opacity={dim}>
          <ellipse cx="120" cy="150" rx="118" ry="140" fill={g("aura")} />
          {[[30, 60], [212, 96], [24, 200], [216, 220], [196, 30]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 ? 2.5 : 3.5} fill={glow} filter={g("glow")} />
          ))}
        </g>
      )}

      <g transform={`translate(0 ${drop})`}>
        {/* Elite: Rücken-Booster */}
        {stage >= 3 && (
          <g>
            <path d="M84 132 L56 96 Q52 92 54 100 L68 150 Z" fill={g("chassis")} stroke={edge} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M156 132 L184 96 Q188 92 186 100 L172 150 Z" fill={g("chassis")} stroke={edge} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M60 104 L70 140 M180 104 L170 140" stroke={glow} strokeWidth="3" strokeLinecap="round" filter={g("glow")} opacity={dim} />
          </g>
        )}

        {/* Beine & Schuhe */}
        {leg([106, 214], [101, 238], [103, 258], "ll")}
        {leg([134, 214], [139, 238], [137, 258], "lr")}
        {shoe(103, "sl")}
        {shoe(137, "sr")}

        {/* Becken */}
        <rect x="90" y="196" width="60" height="22" rx="10" fill={top === "tank" ? "#1E1C3C" : JOINT} />
        <rect x="96" y="200" width="48" height="4" rx="2" fill="#fff" opacity="0.08" />

        {/* Hoodie: Kapuze hinter dem Hals */}
        {top === "hoodie" && <path d="M86 128 Q84 104 120 104 Q156 104 154 128 Z" fill={shade(acc, -55)} />}

        {/* Arme hinter dem Körper zuerst zeichnen, wenn sie hängen */}
        {mood !== "top" && arm(SL, EL, HL, "al")}
        {mood !== "top" && mood !== "start" && arm(SR, ER, HR, "ar")}

        {/* Rumpf */}
        <path
          d="M70 140 Q70 124 88 124 H152 Q170 124 170 140 L159 190 Q157 201 146 201 H94 Q83 201 81 190 Z"
          fill={top === "goldanzug" ? g("gold") : top === "hoodie" ? g("hood") : top === "trikot" ? "#F3F4FA" : top === "tank" ? "#1E1C3C" : g("chassis")}
          stroke={top === "tee" ? edge : "rgba(0,0,0,0.25)"}
          strokeWidth="1.5"
        />
        {top === "tee" && (
          <g>
            <path d="M92 134 H148 L143 168 Q141 175 134 175 H106 Q99 175 97 168 Z" fill={g("acc")} opacity="0.95" />
            <path d="M96 136 H144" stroke="#fff" strokeWidth="2" opacity="0.4" strokeLinecap="round" />
            <path d="M104 186 H136" stroke={edge} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          </g>
        )}
        {top === "tank" && (
          <g>
            <path d="M78 136 L88 196 M162 136 L152 196" stroke={acc} strokeWidth="4" strokeLinecap="round" />
            <path d="M74 132 Q120 120 166 132" stroke={body} strokeWidth="10" strokeLinecap="round" fill="none" />
          </g>
        )}
        {top === "trikot" && (
          <g>
            <path d="M72 136 Q120 126 168 136 L167 146 Q120 136 73 146 Z" fill={acc} />
            <text x="120" y="184" textAnchor="middle" fontFamily="var(--font-display), sans-serif" fontWeight="800" fontSize="30" fill={acc} style={{ fontStretch: "125%" }}>
              1
            </text>
          </g>
        )}
        {top === "hoodie" && (
          <g>
            <path d="M96 168 H144 L148 192 H92 Z" fill={shade(acc, -55)} opacity="0.6" />
            <path d="M110 128 L108 150 M130 128 L132 150" stroke="#F3F4FA" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="108" cy="152" r="2.5" fill="#F3F4FA" />
            <circle cx="132" cy="152" r="2.5" fill="#F3F4FA" />
          </g>
        )}
        {top === "goldanzug" && (
          <g stroke="#9A6408" strokeWidth="1.5" fill="none" opacity="0.7">
            <path d="M120 128 V198" />
            <path d="M84 150 Q120 158 156 150" />
            <path d="M86 174 Q120 182 154 174" />
            <path d="M96 132 Q108 130 116 134" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {/* Energie-Kern */}
        {top !== "hoodie" && top !== "trikot" && (
          <g opacity={dim}>
            <circle cx="120" cy="152" r={stage >= 4 ? 13 : stage >= 2 ? 11 : 9} fill={JOINT} />
            <circle cx="120" cy="152" r={stage >= 4 ? 8 : stage >= 2 ? 7 : 5.5} fill={glow} filter={g("glow")} />
            {stage >= 2 && <circle cx="120" cy="152" r={stage >= 4 ? 17 : 15} stroke={glow} strokeWidth="1.5" fill="none" opacity="0.6" strokeDasharray="4 4" />}
          </g>
        )}

        {/* Medaille */}
        {extra === "medaille" && (
          <g>
            <path d="M104 126 L120 162 L136 126" stroke="#5C8DFF" strokeWidth="7" fill="none" strokeLinejoin="round" />
            <path d="M104 126 L120 162 L136 126" stroke="#E0453A" strokeWidth="2.5" fill="none" strokeLinejoin="round" />
            <circle cx="120" cy="170" r="12" fill={g("gold")} stroke="#9A6408" strokeWidth="1.5" />
            <path d="M120 163 l2 4.5 5 .5 -3.8 3.3 1.2 4.8 -4.4 -2.6 -4.4 2.6 1.2 -4.8 -3.8 -3.3 5 -.5 Z" fill="#FFF4C2" />
          </g>
        )}

        {/* Athlet: Schulterpanzer */}
        {stage >= 2 && (
          <g>
            <path d="M58 142 Q56 120 80 120 Q92 120 94 130 L88 142 Q74 136 58 142 Z" fill={g("acc")} stroke={accDark} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M182 142 Q184 120 160 120 Q148 120 146 130 L152 142 Q166 136 182 142 Z" fill={g("acc")} stroke={accDark} strokeWidth="1.5" strokeLinejoin="round" />
            <path d="M64 130 Q72 124 82 124" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.5" />
          </g>
        )}

        {/* Arme vor dem Körper */}
        {mood === "top" && arm(SL, EL, HL, "al")}
        {(mood === "top" || mood === "start") && arm(SR, ER, HR, "ar")}

        {/* Hantel in der rechten Hand */}
        {extra === "hantel" && (
          <g transform={`translate(${HR[0]} ${HR[1]})`}>
            <rect x="-3" y="-22" width="6" height="44" rx="3" fill="#8D91A8" />
            {[-22, 14].map((y) => (
              <g key={y}>
                <rect x="-12" y={y} width="24" height="8" rx="3" fill="#2A2748" stroke="#0E0C22" strokeWidth="1.2" />
                <rect x="-9" y={y + 1.5} width="18" height="2" rx="1" fill="#fff" opacity="0.25" />
              </g>
            ))}
            <circle r="9.5" fill={g("chassis")} stroke={edge} strokeWidth="1.5" />
          </g>
        )}

        {/* Hals */}
        <rect x="111" y="110" width="18" height="18" rx="6" fill={JOINT} />

        {/* Kopf */}
        <g transform={`rotate(${headTilt} 120 112)`}>
          {stage >= 4 && head !== "krone" && <ellipse cx="120" cy="32" rx="30" ry="7" stroke={glow} strokeWidth="2.5" fill="none" filter={g("glow")} opacity={0.9 * dim} />}
          {!covered && avatar.hair === 1 && head !== "kopfhoerer" && (
            <g>
              <path d="M146 46 L156 20" stroke={edge} strokeWidth="3" strokeLinecap="round" />
              <circle cx="157" cy="18" r="5" fill={glow} filter={g("glow")} opacity={dim} />
            </g>
          )}
          {!covered && avatar.hair === 2 && head !== "kopfhoerer" && (
            <path d="M106 44 Q112 20 134 22 Q126 30 134 44 Z" fill={g("acc")} stroke={accDark} strokeWidth="1.5" strokeLinejoin="round" />
          )}
          {avatar.hair === 3 && head !== "kopfhoerer" && (
            <g>
              {[70, 170].map((x) => (
                <g key={x}>
                  <circle cx={x} cy="80" r="11" fill={g("acc")} stroke={accDark} strokeWidth="1.5" />
                  <circle cx={x} cy="80" r="5" fill={glow} filter={g("glow")} opacity={dim} />
                </g>
              ))}
            </g>
          )}
          <rect x="78" y="40" width="84" height="74" rx="32" fill={g("chassis")} stroke={edge} strokeWidth="1.5" />
          <path d="M92 50 Q104 43 118 43" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity={dark ? 0.25 : 0.7} />
          {/* Visier */}
          <rect x="86" y="62" width="68" height="40" rx="18" fill={g("visor")} />
          <rect x="86" y="62" width="68" height="40" rx="18" fill="none" stroke={glow} strokeWidth="1.2" opacity={0.35 * dim} />
          <g filter={g("glow")} opacity={dim}>
            {eyes}
          </g>
          <path d="M94 68 Q102 65 112 65" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.22" />

          {extra === "sonnenbrille" && (
            <g>
              <rect x="84" y="70" width="72" height="22" rx="11" fill="#0B0A1C" stroke="#000" strokeWidth="1" />
              <path d="M90 78 Q120 72 150 78" stroke={glow} strokeWidth="2" fill="none" opacity="0.7" />
              <path d="M94 76 L104 74 M98 86 L118 82" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
            </g>
          )}

          {head === "stirnband" && (
            <g>
              <path d="M79 50 Q120 40 161 50 L161 60 Q120 51 79 60 Z" fill={g("acc")} />
              <path d="M82 53 Q120 45 158 53" stroke="#fff" strokeWidth="1.5" fill="none" opacity="0.5" />
              <path d="M160 52 Q176 48 182 58 M160 57 Q172 62 176 72" stroke={acc} strokeWidth="5" fill="none" strokeLinecap="round" />
            </g>
          )}
          {head === "cap" && (
            <g>
              <path d="M77 66 C74 22 166 22 163 66 Z" fill={g("acc")} stroke={accDark} strokeWidth="1.5" />
              <path d="M120 27 C110 38 106 52 106 66 M120 27 C130 38 134 52 134 66" stroke={accDark} strokeWidth="1.2" fill="none" opacity="0.6" />
              <path d="M90 50 Q98 38 112 33" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.4" />
              <circle cx="120" cy="27" r="3.5" fill={accDark} />
              <path d="M68 64 Q120 50 172 64 Q176 71 166 72 Q120 62 74 72 Q64 71 68 64 Z" fill={shade(acc, -40)} />
              <path d="M112 48 l5 4 l9 -9" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
            </g>
          )}
          {head === "beanie" && (
            <g>
              <path d="M76 66 C70 16 170 16 164 66 Z" fill="#2E2A5A" />
              {[90, 100, 110, 120, 130, 140, 150].map((x) => (
                <path key={x} d={`M${x} ${x === 90 || x === 150 ? 36 : 28} V58`} stroke="#3D3872" strokeWidth="4" strokeLinecap="round" />
              ))}
              <rect x="72" y="52" width="96" height="16" rx="8" fill="#3D3872" />
              <rect x="112" y="55" width="16" height="10" rx="2" fill={acc} />
            </g>
          )}
          {head === "kopfhoerer" && (
            <g>
              <path d="M72 84 C66 18 174 18 168 84" stroke={JOINT} strokeWidth="9" fill="none" strokeLinecap="round" />
              <path d="M100 32 Q120 26 140 32" stroke={acc} strokeWidth="5" fill="none" strokeLinecap="round" />
              {[58, 160].map((x) => (
                <g key={x}>
                  <rect x={x} y="62" width="22" height="40" rx="10" fill={JOINT} />
                  <rect x={x + 4} y="68" width="14" height="28" rx="7" fill={g("acc")} />
                  <circle cx={x + 11} cy="82" r="3" fill={glow} filter={g("glow")} />
                </g>
              ))}
            </g>
          )}
          {head === "krone" && (
            <g transform="translate(0 -4)" filter={g("glow")}>
              <path d="M94 34 L96 12 L108 24 L120 6 L132 24 L144 12 L146 34 Z" fill={g("gold")} stroke="#9A6408" strokeWidth="1.2" strokeLinejoin="round" />
              <rect x="92" y="31" width="56" height="7" rx="3" fill={g("gold")} stroke="#9A6408" strokeWidth="1.2" />
              <circle cx="120" cy="34.5" r="2.5" fill={glow} />
            </g>
          )}
        </g>
      </g>

      {mood === "muede" && (
        <g fill={glow} fontWeight="800" fontFamily="var(--font-display), sans-serif" opacity="0.8">
          <text x="180" y="50" fontSize="16">z</text>
          <text x="194" y="32" fontSize="22">z</text>
        </g>
      )}
      {mood === "top" && (
        <g fill={glow} filter={g("glow")}>
          <path d="M24 132 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3 Z" />
          <path d="M214 146 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 Z" />
        </g>
      )}
    </svg>
  );
}

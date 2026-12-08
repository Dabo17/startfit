"use client";

// Der Fitness-Buddy: eigene, menschliche Figur im Toon-Stil (Konturen, Schattierung, Glanzlichter).
// Laune ändert Mimik und Haltung, freigeschaltete Ausrüstung wird angezogen.
import { useId } from "react";
import type { Equipped } from "@/convex/cosmetics";

export type Avatar = { skin: number; hair: number; hairColor: number; shirt: number };
export type BuddyMood = "start" | "top" | "gut" | "muede" | "traurig";

export const SKINS = ["#F7D9C4", "#EDBB98", "#CF9468", "#93603F", "#5E3B27"];
export const HAIR_COLORS = ["#2A1C14", "#6E4528", "#DDB066", "#C24B2E", "#5B6CFF"];
export const SHIRTS = ["#3DF2B0", "#5C8DFF", "#FF7A5C", "#B98CFF", "#FFD23F"];
export const HAIR_STYLES = ["Kurz", "Zopf", "Dutt", "Locken"];

export const DEFAULT_AVATAR: Avatar = { skin: 1, hair: 0, hairColor: 1, shirt: 0 };

const NO_GEAR: Partial<Equipped> = {};
const OUT = "#1A1540"; // Konturfarbe
const SW = 3; // Konturstärke

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

/* ---------------- Haare: hintere Ebene (hinter dem Kopf) ---------------- */
function HairBack({ style, fill, dark }: { style: number; fill: string; dark: string }) {
  if (style === 1) {
    // Pferdeschwanz: kommt hinten oben aus dem Kopf und schwingt rechts nach unten
    return (
      <g>
        <path
          d="M150 60 C182 58 196 84 192 116 C189 140 176 156 160 166 C170 148 174 128 168 108 C164 92 156 80 146 74 Z"
          fill={fill}
          stroke={OUT}
          strokeWidth={SW}
          strokeLinejoin="round"
        />
        <path d="M176 82 C186 104 184 130 170 150" stroke={dark} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
        <path d="M168 90 C176 108 176 126 168 140" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.25" />
      </g>
    );
  }
  if (style === 2) {
    // Dutt oben auf dem Kopf
    return (
      <g>
        <circle cx="120" cy="34" r="22" fill={fill} stroke={OUT} strokeWidth={SW} />
        <path d="M104 30 C110 20 130 18 138 28" stroke={dark} strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M106 40 C114 46 128 46 136 38" stroke={dark} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.8" />
        <ellipse cx="112" cy="26" rx="6" ry="3.5" fill="#fff" opacity="0.3" />
      </g>
    );
  }
  if (style === 3) {
    // Locken: volle Silhouette rund um den Kopf
    return (
      <g fill={fill} stroke={OUT} strokeWidth={SW}>
        {Array.from({ length: 11 }, (_, i) => {
          const ang = Math.PI * (0.95 + (i * 1.1) / 10);
          return <circle key={i} cx={120 + Math.cos(ang) * 50} cy={92 + Math.sin(ang) * 50} r={17} />;
        })}
      </g>
    );
  }
  return null;
}

/* ---------------- Haare: vordere Ebene (über dem Gesicht) ---------------- */
function HairFront({ style, fill, dark, covered }: { style: number; fill: string; dark: string; covered: boolean }) {
  // Unter Kappe/Mütze nur die seitlichen Haare zeigen
  if (covered) {
    return (
      <g fill={fill} stroke={OUT} strokeWidth={SW} strokeLinejoin="round">
        <path d="M72 90 C70 98 72 108 76 114 L82 100 Z" />
        <path d="M168 90 C170 98 168 108 164 114 L158 100 Z" />
      </g>
    );
  }
  switch (style) {
    case 1: // nach hinten gebunden (für Zopf)
    case 2: // nach hinten gebunden (für Dutt)
      return (
        <g>
          <path
            d="M70 100 C62 52 94 38 122 38 C152 38 180 54 170 100 C166 80 154 66 136 62 C126 60 112 60 102 64 C84 70 74 82 70 100 Z"
            fill={fill}
            stroke={OUT}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <path d="M100 48 C112 42 132 42 146 50" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.28" />
          <path d="M112 62 C118 52 130 46 146 46 M96 68 C102 58 112 50 124 46" stroke={dark} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity="0.8" />
        </g>
      );
    case 3: // Lockiger Pony
      return (
        <g fill={fill} stroke={OUT} strokeWidth={SW}>
          {[
            [82, 66, 13], [98, 54, 14], [116, 50, 14], [134, 52, 14], [150, 60, 13], [162, 74, 11], [76, 80, 11],
          ].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
          <circle cx="112" cy="46" r="4" fill="#fff" stroke="none" opacity="0.3" />
          <circle cx="130" cy="48" r="4" fill="#fff" stroke="none" opacity="0.25" />
        </g>
      );
    default: // Kurzer, sportlicher Schnitt mit Pony
      return (
        <g>
          <path
            d="M70 98 C62 54 92 36 122 37 C154 38 180 58 170 98 C167 86 161 78 154 74 L148 82 L141 70 L130 78 L122 66 L110 76 L100 68 L92 80 C82 82 74 88 70 98 Z"
            fill={fill}
            stroke={OUT}
            strokeWidth={SW}
            strokeLinejoin="round"
          />
          <path d="M96 48 C110 42 134 41 150 50" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.28" />
          <path d="M126 44 L120 60 M140 48 L134 62" stroke={dark} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        </g>
      );
  }
}

/* ---------------- Schuhe ---------------- */
function Shoe({ x, kind, accent, gold }: { x: number; kind: string; accent: string; gold: string }) {
  const upper = kind === "goldschuh" ? gold : kind === "neon" ? "#D4FF3A" : "#F4F3FF";
  const sole = kind === "goldschuh" ? "#FFF6D6" : kind === "neon" ? "#FF4FD8" : "#DAD8F0";
  const stripe = kind === "goldschuh" ? "#B8860B" : kind === "neon" ? "#1A1540" : accent;
  return (
    <g>
      <path d={`M${x} 272 C${x} 260 ${x + 6} 256 ${x + 16} 256 C${x + 28} 256 ${x + 34} 262 ${x + 34} 272 Z`} fill={upper} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={x - 1} y="270" width="36" height="8" rx="4" fill={sole} stroke={OUT} strokeWidth={SW} />
      <path d={`M${x + 6} 268 C${x + 14} 262 ${x + 22} 266 ${x + 30} 260`} stroke={stripe} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d={`M${x + 12} 259 h10 M${x + 13} 263 h8`} stroke={OUT} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <ellipse cx={x + 10} cy="262" rx="4" ry="2" fill="#fff" opacity="0.5" />
    </g>
  );
}

export default function BuddyAvatar({
  avatar = DEFAULT_AVATAR,
  mood = "gut",
  equipped = NO_GEAR,
  size = 200,
  animate = true,
  accent = "#3DF2B0",
}: {
  avatar?: Avatar;
  mood?: BuddyMood;
  equipped?: Partial<Equipped>;
  size?: number;
  animate?: boolean;
  accent?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const skin = SKINS[avatar.skin] ?? SKINS[1];
  const skinShade = shade(skin, -32);
  const hair = HAIR_COLORS[avatar.hairColor] ?? HAIR_COLORS[0];
  const hairDark = shade(hair, -35);
  const shirt = SHIRTS[avatar.shirt] ?? SHIRTS[0];
  const shirtDark = shade(shirt, -45);
  const tired = mood === "muede" || mood === "traurig";

  const top = equipped.top ?? "tee";
  const head = equipped.head ?? "none";
  const shoes = equipped.shoes ?? "standard";
  const acc = equipped.accessory ?? "none";
  const covered = head === "cap" || head === "beanie";

  const g = (id: string) => `url(#${id}${uid})`;
  const gold = g("gold");
  const longSleeves = top === "hoodie" || top === "goldanzug";
  const torsoFill = top === "goldanzug" ? gold : top === "trikot" ? "#F4F3FF" : top === "hoodie" ? g("hood") : g("shirt");
  const sleeveFill = top === "goldanzug" ? gold : top === "trikot" ? "#F4F3FF" : top === "hoodie" ? shade(shirt, -10) : shirt;

  // Haltung
  const armsUp = mood === "top";
  const rightUp = armsUp || mood === "start";
  const leftArm = armsUp ? "M90 160 Q58 148 50 82" : tired ? "M91 162 Q84 196 86 224" : "M90 160 Q74 188 78 214";
  const rightArm = rightUp ? "M150 160 Q182 148 190 82" : tired ? "M149 162 Q156 196 154 224" : "M150 160 Q166 188 162 214";
  const leftHand: [number, number] = armsUp ? [50, 76] : tired ? [86, 229] : [78, 219];
  const rightHand: [number, number] = rightUp ? [190, 76] : tired ? [154, 229] : [162, 219];
  const bodyShift = tired ? 6 : 0;
  const headTilt = mood === "traurig" ? -7 : mood === "muede" ? 6 : 0;
  const cls = animate ? (mood === "top" ? "buddy-bounce" : mood === "start" ? "buddy-wave" : tired ? "" : "buddy-breathe") : "";
  const eyeY = mood === "traurig" ? 103 : 100;

  const arm = (d: string, key: string) => (
    <g key={key}>
      <path d={d} stroke={OUT} strokeWidth="23" strokeLinecap="round" fill="none" />
      <path d={d} stroke={longSleeves ? sleeveFill : skin} strokeWidth="17" strokeLinecap="round" fill="none" />
      {!longSleeves && top !== "tank" && (
        <path d={d} pathLength={100} strokeDasharray="30 200" stroke={sleeveFill} strokeWidth="20" strokeLinecap="round" fill="none" />
      )}
      {longSleeves && (
        <path d={d} pathLength={100} strokeDasharray="0 84 10 200" stroke={top === "goldanzug" ? "#C98A12" : shirtDark} strokeWidth="17" fill="none" />
      )}
      {top === "goldanzug" && <path d={d} stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity="0.85" pathLength={100} strokeDasharray="80 200" />}
      {top === "trikot" && <path d={d} pathLength={100} strokeDasharray="0 26 5 200" stroke={shirt} strokeWidth="20" fill="none" />}
    </g>
  );

  return (
    <svg
      viewBox="0 0 240 300"
      width={size}
      height={(size * 300) / 240}
      role="img"
      aria-label={`Fitness-Buddy, Stimmung: ${mood}`}
      className={cls}
      style={{ overflow: "visible" }}
    >
      <defs>
        <radialGradient id={`skin${uid}`} cx="38%" cy="30%" r="78%">
          <stop offset="0%" stopColor={shade(skin, 22)} />
          <stop offset="65%" stopColor={skin} />
          <stop offset="100%" stopColor={skinShade} />
        </radialGradient>
        <linearGradient id={`gold${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF4B8" />
          <stop offset="40%" stopColor="#FFCB3D" />
          <stop offset="75%" stopColor="#E39A14" />
          <stop offset="100%" stopColor="#FFD970" />
        </linearGradient>
        <linearGradient id={`shirt${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(shirt, 25)} />
          <stop offset="100%" stopColor={shade(shirt, -25)} />
        </linearGradient>
        <linearGradient id={`hood${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(shirt, 5)} />
          <stop offset="100%" stopColor={shade(shirt, -40)} />
        </linearGradient>
        <linearGradient id={`hair${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(hair, 30)} />
          <stop offset="100%" stopColor={hair} />
        </linearGradient>
        <linearGradient id={`cap${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(shirt, 30)} />
          <stop offset="100%" stopColor={shade(shirt, -20)} />
        </linearGradient>
        <linearGradient id={`lens${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6E5BFF" />
          <stop offset="55%" stopColor="#1A1540" />
          <stop offset="100%" stopColor="#FF4FD8" />
        </linearGradient>
        <linearGradient id={`metal${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E9E8FF" />
          <stop offset="50%" stopColor="#8C8AB8" />
          <stop offset="100%" stopColor="#4A4777" />
        </linearGradient>
        <linearGradient id={`beanie${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF9A7E" />
          <stop offset="100%" stopColor="#E9502F" />
        </linearGradient>
      </defs>

      <ellipse cx="120" cy="282" rx={tired ? 64 : 58} ry="9" fill="rgba(0,0,0,0.35)" />

      <g transform={`translate(0 ${bodyShift})`}>
        {/* Haare hinten */}
        <g transform={`rotate(${headTilt} 120 100)`}>
          {!covered && <HairBack style={avatar.hair} fill={g("hair")} dark={hairDark} />}
        </g>

        {/* Beine */}
        {[97, 125].map((x) => (
          <rect key={x} x={x} y="228" width="18" height="38" rx="8" fill={top === "goldanzug" ? gold : skin} stroke={OUT} strokeWidth={SW} />
        ))}
        {top === "goldanzug" && <path d="M106 232 V262 M134 232 V262" stroke="#fff" strokeWidth="3" opacity="0.85" />}
        <Shoe x={86} kind={shoes} accent={shirt} gold={gold} />
        <Shoe x={120} kind={shoes} accent={shirt} gold={gold} />

        {/* Shorts */}
        {top !== "goldanzug" && (
          <g>
            <path d="M86 204 H154 L156 238 H124 L120 226 L116 238 H84 Z" fill="#2B2668" stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M88 210 H152" stroke="#3E3890" strokeWidth="4" />
            <path d="M90 216 L88 236 M150 216 L152 236" stroke={shirt} strokeWidth="3" opacity="0.9" />
          </g>
        )}

        {/* Arme */}
        {arm(leftArm, "l")}
        {arm(rightArm, "r")}

        {/* Oberkörper */}
        {top === "tank" ? (
          <path d="M90 154 L101 144 L108 158 Q120 166 132 158 L139 144 L150 154 L154 212 H86 Z" fill={g("shirt")} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        ) : (
          <path d="M82 162 Q82 146 98 143 H142 Q158 146 158 162 L155 212 H85 Z" fill={torsoFill} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
        )}

        {/* Outfit-Details */}
        {top === "tee" && (
          <g>
            <path d="M104 144 Q120 158 136 144" fill={skin} stroke={OUT} strokeWidth="2.5" />
            <path d="M104 144 Q120 158 136 144" fill="none" stroke={shirtDark} strokeWidth="4" />
            <path d="M110 184 l7 7 l14 -16" stroke="#fff" strokeWidth="5.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M90 170 Q92 196 92 208" stroke="#fff" strokeWidth="3" opacity="0.18" strokeLinecap="round" />
          </g>
        )}
        {top === "tank" && (
          <g>
            <path d="M108 158 Q120 166 132 158" fill="none" stroke={shirtDark} strokeWidth="3.5" />
            <path d="M98 190 H142" stroke="#fff" strokeWidth="4" opacity="0.5" strokeLinecap="round" />
            <path d="M104 198 H136" stroke="#fff" strokeWidth="4" opacity="0.3" strokeLinecap="round" />
          </g>
        )}
        {top === "hoodie" && (
          <g>
            {/* Kapuze um den Hals */}
            <path d="M94 152 Q120 172 146 152 Q152 140 140 136 Q120 150 100 136 Q88 140 94 152 Z" fill={shade(shirt, -25)} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
            <path d="M101 142 Q120 156 139 142" stroke={shade(shirt, -55)} strokeWidth="3" fill="none" />
            {/* Kordeln */}
            <path d="M112 156 Q110 168 112 176 M128 156 Q130 168 128 176" stroke="#fff" strokeWidth="2.8" fill="none" strokeLinecap="round" />
            <circle cx="112" cy="178" r="2.6" fill="#fff" />
            <circle cx="128" cy="178" r="2.6" fill="#fff" />
            {/* Bauchtasche */}
            <path d="M100 188 H140 L146 206 H94 Z" fill={shade(shirt, -30)} stroke={OUT} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M86 208 H154" stroke={shirtDark} strokeWidth="5" />
          </g>
        )}
        {top === "trikot" && (
          <g>
            <path d="M84 166 L88 210 M156 166 L152 210" stroke={shirt} strokeWidth="8" />
            <path d="M104 143 L120 162 L136 143" fill={skin} stroke={shirt} strokeWidth="5" strokeLinejoin="round" />
            <text x="121" y="201" textAnchor="middle" fontSize="36" fontWeight="900" fill={shirt} stroke={OUT} strokeWidth="2" paintOrder="stroke" fontFamily="var(--font-bricolage), Arial Black, sans-serif">7</text>
          </g>
        )}
        {top === "goldanzug" && (
          <g>
            <path d="M104 143 L120 156 L136 143" fill="#FFF4B8" stroke={OUT} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M120 156 V211" stroke={OUT} strokeWidth="2" />
            <path d="M120 156 V211" stroke="#FFF4B8" strokeWidth="1" strokeDasharray="2 3" />
            <rect x="116" y="164" width="8" height="10" rx="2" fill="#FFF4B8" stroke={OUT} strokeWidth="1.5" />
            <path d="M90 156 Q86 184 88 206" stroke="#fff" strokeWidth="3" fill="none" opacity="0.6" />
          </g>
        )}

        {/* Medaille */}
        {acc === "medaille" && (
          <g>
            <path d="M102 145 L116 182 M138 145 L124 182" stroke="#E0453A" strokeWidth="8" strokeLinecap="round" />
            <path d="M102 145 L116 182 M138 145 L124 182" stroke="#fff" strokeWidth="2" opacity="0.6" />
            <circle cx="120" cy="190" r="14" fill={gold} stroke={OUT} strokeWidth={SW} />
            <circle cx="120" cy="190" r="9.5" fill="none" stroke="#B8860B" strokeWidth="1.8" />
            <path d="M120 183 l2.4 4.8 5.3 .8 -3.8 3.7 .9 5.2 -4.8 -2.5 -4.8 2.5 .9 -5.2 -3.8 -3.7 5.3 -.8 Z" fill="#FFF4B8" stroke="#B8860B" strokeWidth="1" />
            <ellipse cx="114" cy="184" rx="3" ry="1.8" fill="#fff" opacity="0.7" />
          </g>
        )}

        {/* Hände + Schweißbänder */}
        {[leftHand, rightHand].map(([x, y], i) => {
          const up = i === 0 ? armsUp : rightUp;
          return (
            <g key={i}>
              {acc === "schweissbaender" && (
                <g>
                  <rect x={x - 11} y={up ? y + 6 : y - 18} width="22" height="11" rx="4" fill={accent} stroke={OUT} strokeWidth="2.5" />
                  <path d={`M${x - 9} ${up ? y + 11.5 : y - 12.5} h18`} stroke="#fff" strokeWidth="2.5" />
                </g>
              )}
              <circle cx={x} cy={y} r="10.5" fill={skin} stroke={OUT} strokeWidth={SW} />
              <ellipse cx={x - 3} cy={y - 3} rx="3.5" ry="2.5" fill="#fff" opacity="0.25" />
            </g>
          );
        })}

        {/* Kurzhantel */}
        {acc === "hantel" && (
          <g transform={`translate(${rightHand[0]} ${rightHand[1]}) rotate(${rightUp ? 80 : 90})`}>
            <rect x="-26" y="-4" width="52" height="8" rx="4" fill={g("metal")} stroke={OUT} strokeWidth="2.5" />
            {[-38, 22].map((px) => (
              <g key={px}>
                <rect x={px} y="-18" width="16" height="36" rx="5" fill="#2E2A66" stroke={OUT} strokeWidth="2.5" />
                <rect x={px + 3} y="-14" width="4" height="26" rx="2" fill="#fff" opacity="0.3" />
                <rect x={px + 16 * (px < 0 ? 1 : -0.4)} y="-11" width="6" height="22" rx="2" fill="#4B45A0" stroke={OUT} strokeWidth="2" />
              </g>
            ))}
            <circle cx="0" cy="0" r="10.5" fill={skin} stroke={OUT} strokeWidth={SW} />
          </g>
        )}

        {/* Kopf */}
        <g transform={`rotate(${headTilt} 120 100)`}>
          <rect x="110" y="130" width="20" height="20" rx="8" fill={skinShade} stroke={OUT} strokeWidth={SW} />
          <circle cx="70" cy="102" r="10" fill={skin} stroke={OUT} strokeWidth={SW} />
          <circle cx="170" cy="102" r="10" fill={skin} stroke={OUT} strokeWidth={SW} />
          <circle cx="120" cy="95" r="50" fill={g("skin")} stroke={OUT} strokeWidth={SW} />

          <HairFront style={avatar.hair} fill={g("hair")} dark={hairDark} covered={covered} />

          {/* Augenbrauen */}
          {mood === "traurig" ? (
            <>
              <path d="M94 86 L109 81" stroke={hairDark} strokeWidth="4.5" strokeLinecap="round" />
              <path d="M146 86 L131 81" stroke={hairDark} strokeWidth="4.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M93 85 Q102 79 110 84" stroke={hairDark} strokeWidth="4.5" fill="none" strokeLinecap="round" />
              <path d="M130 84 Q138 79 147 85" stroke={hairDark} strokeWidth="4.5" fill="none" strokeLinecap="round" />
            </>
          )}

          {/* Augen */}
          {mood === "muede" ? (
            <>
              <path d="M95 101 Q102 106 109 101" stroke={OUT} strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M131 101 Q138 106 145 101" stroke={OUT} strokeWidth="4" fill="none" strokeLinecap="round" />
            </>
          ) : mood === "top" ? (
            <>
              <path d="M94 103 Q102 92 110 103" stroke={OUT} strokeWidth="4.5" fill="none" strokeLinecap="round" />
              <path d="M130 103 Q138 92 146 103" stroke={OUT} strokeWidth="4.5" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx="102" cy={eyeY} rx="7.5" ry="9" fill={OUT} />
              <ellipse cx="138" cy={eyeY} rx="7.5" ry="9" fill={OUT} />
              <circle cx="104.8" cy={eyeY - 3.4} r="3" fill="#fff" />
              <circle cx="140.8" cy={eyeY - 3.4} r="3" fill="#fff" />
              <circle cx="99.5" cy={eyeY + 3.5} r="1.4" fill="#fff" opacity="0.7" />
              <circle cx="135.5" cy={eyeY + 3.5} r="1.4" fill="#fff" opacity="0.7" />
            </>
          )}

          {/* Nase */}
          <path d="M117 109 Q120 112 123 109" stroke={skinShade} strokeWidth="3" fill="none" strokeLinecap="round" />

          {/* Wangen */}
          {(mood === "top" || mood === "start" || mood === "gut") && (
            <>
              <ellipse cx="89" cy="115" rx="8.5" ry="5" fill="#FF7A8A" opacity="0.4" />
              <ellipse cx="151" cy="115" rx="8.5" ry="5" fill="#FF7A8A" opacity="0.4" />
            </>
          )}

          {/* Mund */}
          {mood === "top" ? (
            <g>
              <path d="M103 115 Q120 138 137 115 Z" fill="#5A1726" stroke={OUT} strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M107 116 H133 L131 120 H109 Z" fill="#fff" />
              <path d="M111 128 Q120 134 129 128 Q120 123 111 128 Z" fill="#FF7A8A" />
            </g>
          ) : mood === "traurig" ? (
            <path d="M107 126 Q120 116 133 126" stroke={OUT} strokeWidth="4" fill="none" strokeLinecap="round" />
          ) : mood === "muede" ? (
            <ellipse cx="120" cy="122" rx="6" ry="7" fill="#5A1726" stroke={OUT} strokeWidth="2.5" />
          ) : (
            <path d="M106 117 Q120 130 134 117" stroke={OUT} strokeWidth="4" fill="none" strokeLinecap="round" />
          )}
          {mood === "traurig" && <path d="M147 108 q-5 10 0 12 q5 -2 0 -12 Z" fill="#7FD8FF" stroke={OUT} strokeWidth="1.5" />}

          {/* Sonnenbrille */}
          {acc === "sonnenbrille" && (
            <g>
              <path d="M74 96 L86 96 M154 96 L166 96" stroke={OUT} strokeWidth="3.5" strokeLinecap="round" />
              <path d="M86 92 H114 Q116 92 115 96 L112 108 Q111 112 106 112 H93 Q88 112 87 108 L85 96 Q85 92 86 92 Z" fill={g("lens")} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M126 92 H154 Q155 92 155 96 L153 108 Q152 112 147 112 H134 Q129 112 128 108 L125 96 Q124 92 126 92 Z" fill={g("lens")} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M114 96 Q120 92 126 96" stroke={OUT} strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <path d="M91 99 L99 95 M131 99 L139 95" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.75" />
              <path d="M95 106 L103 102 M135 106 L143 102" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity="0.4" />
            </g>
          )}

          {/* ------- Kopf-Ausrüstung ------- */}
          {head === "stirnband" && (
            <g>
              {/* Knoten-Enden seitlich */}
              <path d="M166 80 C180 80 188 90 190 102 C182 96 176 94 168 94 Z" fill={accent} stroke={OUT} strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M166 84 C176 90 180 100 178 112 C172 104 168 100 164 96 Z" fill={shade(accent.startsWith("#") ? accent : "#3DF2B0", -30)} stroke={OUT} strokeWidth="2.5" strokeLinejoin="round" />
              <path d="M70 80 Q120 58 170 80 L171 95 Q120 74 69 95 Z" fill={accent} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M71 87 Q120 66 169 87" stroke="#fff" strokeWidth="3" fill="none" opacity="0.85" />
              <path d="M84 80 Q110 68 132 68" stroke="#fff" strokeWidth="2" fill="none" opacity="0.35" strokeLinecap="round" />
            </g>
          )}
          {head === "cap" && (
            <g>
              {/* Krone der Kappe */}
              <path d="M70 86 C66 36 174 36 170 86 Z" fill={g("cap")} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M120 40 C108 52 102 68 100 86 M120 40 C132 52 138 68 140 86" stroke={OUT} strokeWidth="1.8" fill="none" opacity="0.45" />
              <path d="M86 66 C92 56 102 50 112 48" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.35" />
              {/* Logo-Patch */}
              <path d="M108 60 H132 L130 76 H110 Z" fill="#fff" stroke={OUT} strokeWidth="2" strokeLinejoin="round" />
              <path d="M113 70 l4 3 l8 -9" stroke={shirt} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              {/* Knopf */}
              <circle cx="120" cy="39" r="5" fill={shirtDark} stroke={OUT} strokeWidth="2" />
              {/* Schirm nach vorne, mit Schatten auf der Stirn */}
              <path d="M76 96 Q120 86 164 96 L164 102 Q120 92 76 102 Z" fill="#000" opacity="0.18" />
              <path d="M58 86 Q120 68 182 86 Q190 94 178 99 Q120 84 62 99 Q50 94 58 86 Z" fill={shirtDark} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              <path d="M64 88 Q120 73 176 88" stroke="#fff" strokeWidth="2" fill="none" opacity="0.3" />
            </g>
          )}
          {head === "beanie" && (
            <g>
              <path d="M66 92 C60 28 180 28 174 92 Z" fill={g("beanie")} stroke={OUT} strokeWidth={SW} strokeLinejoin="round" />
              {[84, 98, 112, 128, 142, 156].map((x) => (
                <path key={x} d={`M${x} ${x < 100 || x > 140 ? 58 : 48} Q${x + 1.5} 68 ${x} 80`} stroke="#C93E22" strokeWidth="2.6" fill="none" strokeLinecap="round" />
              ))}
              <path d="M82 66 C90 52 102 46 114 44" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.3" />
              {/* Umschlag */}
              <rect x="62" y="78" width="116" height="22" rx="11" fill="#E9502F" stroke={OUT} strokeWidth={SW} />
              {Array.from({ length: 13 }, (_, i) => (
                <path key={i} d={`M${72 + i * 8} 82 V96`} stroke="#B9341A" strokeWidth="2.2" strokeLinecap="round" />
              ))}
              {/* Bommel */}
              <g stroke={OUT} strokeWidth="2.5">
                <circle cx="120" cy="26" r="14" fill="#FFF3EC" />
              </g>
              <circle cx="114" cy="22" r="4" fill="#fff" />
              <path d="M110 30 Q120 36 130 30" stroke="#E8D6CC" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </g>
          )}
          {head === "kopfhoerer" && (
            <g>
              <path d="M64 104 C56 28 184 28 176 104" stroke={OUT} strokeWidth="14" fill="none" strokeLinecap="round" />
              <path d="M64 104 C56 28 184 28 176 104" stroke="#3A3580" strokeWidth="8" fill="none" strokeLinecap="round" />
              <path d="M98 42 C112 37 128 37 142 42" stroke={accent} strokeWidth="8" fill="none" strokeLinecap="round" />
              <path d="M100 41 C112 37 126 37 138 40" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.5" />
              {[
                [48, 1],
                [164, -1],
              ].map(([x, dir]) => (
                <g key={x}>
                  <rect x={x} y="80" width="28" height="42" rx="13" fill="#2E2A66" stroke={OUT} strokeWidth={SW} />
                  <rect x={dir === 1 ? x + 16 : x + 2} y="84" width="10" height="34" rx="5" fill="#4B45A0" />
                  <rect x={dir === 1 ? x + 4 : x + 16} y="90" width="8" height="22" rx="4" fill={accent} stroke={OUT} strokeWidth="2" />
                  <ellipse cx={x + 9} cy="88" rx="3" ry="2" fill="#fff" opacity="0.4" />
                </g>
              ))}
            </g>
          )}
          {head === "krone" && (
            <g transform="rotate(-6 120 40)">
              <path
                d="M84 62 L88 30 Q89 26 92 29 L104 42 L116 20 Q120 14 124 20 L136 42 L148 29 Q151 26 152 30 L156 62 Z"
                fill={gold}
                stroke={OUT}
                strokeWidth={SW}
                strokeLinejoin="round"
              />
              <rect x="82" y="56" width="76" height="12" rx="5" fill={gold} stroke={OUT} strokeWidth={SW} />
              <circle cx="120" cy="62" r="4.5" fill="#E0453A" stroke={OUT} strokeWidth="1.8" />
              <circle cx="100" cy="62" r="3.5" fill="#5C8DFF" stroke={OUT} strokeWidth="1.5" />
              <circle cx="140" cy="62" r="3.5" fill="#3DF2B0" stroke={OUT} strokeWidth="1.5" />
              <circle cx="120" cy="24" r="4" fill="#FF4FD8" stroke={OUT} strokeWidth="1.5" />
              <circle cx="90" cy="31" r="3" fill="#fff" stroke={OUT} strokeWidth="1.5" />
              <circle cx="150" cy="31" r="3" fill="#fff" stroke={OUT} strokeWidth="1.5" />
              <path d="M96 52 L108 40 M128 36 L140 50" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
            </g>
          )}
        </g>
      </g>

      {mood === "muede" && (
        <g fill="#B8B4E3" stroke={OUT} strokeWidth="1.5" paintOrder="stroke" fontWeight="800" fontFamily="var(--font-bricolage), sans-serif">
          <text x="182" y="50" fontSize="18">z</text>
          <text x="196" y="32" fontSize="24">Z</text>
        </g>
      )}
      {mood === "top" && (
        <g fill="#FFD23F" stroke={OUT} strokeWidth="1.5" strokeLinejoin="round">
          <path d="M22 130 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 Z" />
          <path d="M212 140 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" />
          <path d="M222 40 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" />
        </g>
      )}
    </svg>
  );
}

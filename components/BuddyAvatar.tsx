"use client";

// Der Fitness-Buddy: eigene, menschliche Figur. Laune ändert Mimik und Haltung,
// freigeschaltete Ausrüstung (Kopf, Outfit, Schuhe, Extras) wird angezogen.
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

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

function Hair({ style, color }: { style: number; color: string }) {
  const dark = shade(color, -25);
  switch (style) {
    case 1: // Zopf
      return (
        <g>
          <path fill={color} d="M164 78 C190 88 194 128 176 152 C184 124 178 102 160 92 Z" />
          <circle cx="166" cy="80" r="7" fill={dark} />
          <path fill={color} d="M71 94 C64 52 94 40 120 40 C148 40 178 52 169 94 C160 72 146 64 120 64 C96 64 80 72 71 94 Z" />
        </g>
      );
    case 2: // Dutt
      return (
        <g fill={color}>
          <circle cx="120" cy="40" r="19" />
          <circle cx="114" cy="35" r="6" fill={shade(color, 25)} opacity="0.5" />
          <path d="M71 94 C64 52 94 44 120 44 C148 44 178 52 169 94 C160 72 146 64 120 64 C96 64 80 72 71 94 Z" />
        </g>
      );
    case 3: // Locken
      return (
        <g fill={color}>
          {Array.from({ length: 9 }, (_, i) => {
            const ang = Math.PI * (1.08 + (i * 0.84) / 8);
            return <circle key={i} cx={120 + Math.cos(ang) * 46} cy={95 + Math.sin(ang) * 46} r={15} />;
          })}
          <circle cx="120" cy="52" r="20" />
        </g>
      );
    default: // Kurz
      return (
        <path
          fill={color}
          d="M71 94 C64 50 96 38 120 38 C148 38 178 50 169 94 C163 78 152 70 138 70 C128 61 109 63 101 69 C88 69 76 78 71 94 Z"
        />
      );
  }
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
  const skinShade = shade(skin, -30);
  const hairColor = HAIR_COLORS[avatar.hairColor] ?? HAIR_COLORS[0];
  const shirt = SHIRTS[avatar.shirt] ?? SHIRTS[0];
  const tired = mood === "muede" || mood === "traurig";
  const top = equipped.top ?? "tee";
  const head = equipped.head ?? "none";
  const shoes = equipped.shoes ?? "standard";
  const acc = equipped.accessory ?? "none";
  const longSleeves = top === "hoodie" || top === "goldanzug";
  const gold = `url(#gold${uid})`;

  const armsUp = mood === "top";
  const rightUp = armsUp || mood === "start";
  const leftArm = armsUp ? "M90 160 Q60 150 62 112" : tired ? "M91 162 Q84 196 86 224" : "M90 160 Q74 188 78 214";
  const rightArm = rightUp ? "M150 160 Q180 150 178 112" : tired ? "M149 162 Q156 196 154 224" : "M150 160 Q166 188 162 214";
  const leftHand: [number, number] = armsUp ? [62, 106] : tired ? [86, 229] : [78, 219];
  const rightHand: [number, number] = rightUp ? [178, 106] : tired ? [154, 229] : [162, 219];

  const sleeveColor = top === "goldanzug" ? gold : top === "hoodie" ? shade(shirt, -18) : top === "trikot" ? "#F3F3FA" : shirt;
  const torsoFill = top === "goldanzug" ? gold : top === "hoodie" ? shade(shirt, -18) : top === "trikot" ? "#F3F3FA" : shirt;
  const shoeFill = shoes === "goldschuh" ? gold : shoes === "neon" ? "#D4FF3A" : "#F3F3FA";
  const soleFill = shoes === "goldschuh" ? "#B8860B" : shoes === "neon" ? "#FF4FD8" : "#C9C9DB";

  const bodyShift = tired ? 6 : 0;
  const headTilt = mood === "traurig" ? -7 : mood === "muede" ? 6 : 0;
  const cls = animate ? (mood === "top" ? "buddy-bounce" : mood === "start" ? "buddy-wave" : tired ? "" : "buddy-breathe") : "";

  const eyeY = mood === "traurig" ? 103 : 100;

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
        <radialGradient id={`skin${uid}`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor={shade(skin, 18)} />
          <stop offset="70%" stopColor={skin} />
          <stop offset="100%" stopColor={skinShade} />
        </radialGradient>
        <linearGradient id={`gold${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF1A8" />
          <stop offset="45%" stopColor="#FFC93D" />
          <stop offset="100%" stopColor="#C98A12" />
        </linearGradient>
        <linearGradient id={`torso${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.12" />
        </linearGradient>
      </defs>

      <ellipse cx="120" cy="280" rx={tired ? 64 : 56} ry="9" fill="rgba(0,0,0,0.35)" />

      <g transform={`translate(0 ${bodyShift})`}>
        {/* Beine */}
        <rect x="97" y="228" width="18" height="38" rx="8" fill={top === "goldanzug" ? gold : skin} />
        <rect x="125" y="228" width="18" height="38" rx="8" fill={top === "goldanzug" ? gold : skin} />
        {/* Schuhe */}
        {[88, 122].map((x) => (
          <g key={x}>
            <rect x={x} y="258" width="32" height="17" rx="8.5" fill={shoeFill} />
            <rect x={x} y="270" width="32" height="6" rx="3" fill={soleFill} />
            <path d={`M${x + 8} 264 l7 4 l8 -6`} stroke={shoes === "standard" ? shirt : "#1B1740"} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </g>
        ))}
        {/* Shorts */}
        {top !== "goldanzug" && <path d="M86 206 H154 V238 H124 L120 228 L116 238 H86 Z" fill="#26224F" />}

        {/* Arme */}
        <path d={leftArm} stroke={longSleeves ? sleeveColor : skin} strokeWidth="17" strokeLinecap="round" fill="none" />
        <path d={rightArm} stroke={longSleeves ? sleeveColor : skin} strokeWidth="17" strokeLinecap="round" fill="none" />
        {top === "goldanzug" && (
          <>
            <path d={leftArm} stroke="#fff" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.8" />
            <path d={rightArm} stroke="#fff" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.8" />
          </>
        )}

        {/* Hoodie-Kapuze */}
        {top === "hoodie" && <ellipse cx="120" cy="146" rx="34" ry="12" fill={shade(shirt, -45)} />}

        {/* Oberkörper */}
        {top === "tank" ? (
          <path d="M90 152 L100 144 L108 160 Q120 168 132 160 L140 144 L150 152 L154 212 H86 Z" fill={torsoFill} />
        ) : (
          <path d="M84 160 Q84 146 98 144 H142 Q156 146 156 160 L154 212 H86 Z" fill={torsoFill} />
        )}
        <path d="M84 160 Q84 146 98 144 H142 Q156 146 156 160 L154 212 H86 Z" fill={`url(#torso${uid})`} />
        {!longSleeves && top !== "tank" && (
          <>
            <circle cx="90" cy="158" r="13" fill={sleeveColor} />
            <circle cx="150" cy="158" r="13" fill={sleeveColor} />
          </>
        )}
        {top === "tee" && (
          <>
            <path d="M106 144 Q120 156 134 144" stroke={shade(shirt, -45)} strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M112 182 l6 6 l12 -14" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
          </>
        )}
        {top === "hoodie" && (
          <>
            <rect x="102" y="182" width="36" height="20" rx="8" fill={shade(shirt, -35)} />
            <path d="M112 150 v16 M128 150 v16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}
        {top === "trikot" && (
          <>
            <path d="M86 160 L90 212 M154 160 L150 212" stroke={shirt} strokeWidth="7" />
            <circle cx="90" cy="158" r="13" fill="#F3F3FA" stroke={shirt} strokeWidth="3" />
            <circle cx="150" cy="158" r="13" fill="#F3F3FA" stroke={shirt} strokeWidth="3" />
            <text x="120" y="196" textAnchor="middle" fontSize="34" fontWeight="900" fill={shirt} fontFamily="inherit">7</text>
          </>
        )}
        {top === "goldanzug" && <path d="M120 146 V210" stroke="#fff" strokeWidth="2.5" opacity="0.9" />}

        {/* Medaille */}
        {acc === "medaille" && (
          <g>
            <path d="M104 146 L120 178 L136 146" stroke="#E0453A" strokeWidth="7" fill="none" />
            <circle cx="120" cy="184" r="12" fill={gold} stroke="#B8860B" strokeWidth="2" />
            <path d="M120 177 l2.5 5 5.5 .8 -4 3.8 1 5.4 -5 -2.6 -5 2.6 1 -5.4 -4 -3.8 5.5 -.8 Z" fill="#fff" opacity="0.85" />
          </g>
        )}

        {/* Hände, Schweißbänder, Hantel */}
        {[leftHand, rightHand].map(([x, y], i) => {
          const up = i === 0 ? armsUp : rightUp;
          return (
            <g key={i}>
              {acc === "schweissbaender" && <rect x={x - 10} y={up ? y + 6 : y - 16} width="20" height="9" rx="4" fill={accent} />}
              <circle cx={x} cy={y} r="10" fill={skin} />
            </g>
          );
        })}
        {acc === "hantel" && (
          <g transform={`translate(${rightHand[0]} ${rightHand[1]}) rotate(${rightUp ? -12 : 0})`}>
            <rect x="-20" y="-3" width="40" height="6" rx="3" fill="#7C7FA6" />
            <rect x="-28" y="-12" width="10" height="24" rx="3" fill="#2E2B5A" />
            <rect x="18" y="-12" width="10" height="24" rx="3" fill="#2E2B5A" />
          </g>
        )}

        {/* Kopf */}
        <g transform={`rotate(${headTilt} 120 100)`}>
          <rect x="110" y="132" width="20" height="18" rx="8" fill={skinShade} />
          <circle cx="70" cy="102" r="10" fill={skin} />
          <circle cx="170" cy="102" r="10" fill={skin} />
          <circle cx="120" cy="95" r="50" fill={`url(#skin${uid})`} />
          {head !== "beanie" && <Hair style={avatar.hair} color={hairColor} />}

          {/* Augenbrauen */}
          {mood === "traurig" ? (
            <>
              <path d="M94 86 L109 81" stroke={shade(hairColor, 10)} strokeWidth="4" strokeLinecap="round" />
              <path d="M146 86 L131 81" stroke={shade(hairColor, 10)} strokeWidth="4" strokeLinecap="round" />
            </>
          ) : (
            <>
              <path d="M93 84 Q102 78 110 83" stroke={shade(hairColor, 10)} strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M130 83 Q138 78 147 84" stroke={shade(hairColor, 10)} strokeWidth="4" fill="none" strokeLinecap="round" />
            </>
          )}

          {/* Augen */}
          {mood === "muede" ? (
            <>
              <path d="M95 101 Q102 106 109 101" stroke="#17142F" strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M131 101 Q138 106 145 101" stroke="#17142F" strokeWidth="4" fill="none" strokeLinecap="round" />
            </>
          ) : mood === "top" ? (
            <>
              <path d="M94 103 Q102 92 110 103" stroke="#17142F" strokeWidth="4.5" fill="none" strokeLinecap="round" />
              <path d="M130 103 Q138 92 146 103" stroke="#17142F" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            </>
          ) : (
            <>
              <ellipse cx="102" cy={eyeY} rx="7" ry="8.5" fill="#17142F" />
              <ellipse cx="138" cy={eyeY} rx="7" ry="8.5" fill="#17142F" />
              <circle cx="104.5" cy={eyeY - 3} r="2.6" fill="#fff" />
              <circle cx="140.5" cy={eyeY - 3} r="2.6" fill="#fff" />
            </>
          )}

          {/* Wangen */}
          {(mood === "top" || mood === "start" || mood === "gut") && (
            <>
              <ellipse cx="90" cy="116" rx="8" ry="4.5" fill="#FF8A7A" opacity="0.45" />
              <ellipse cx="150" cy="116" rx="8" ry="4.5" fill="#FF8A7A" opacity="0.45" />
            </>
          )}

          {/* Mund */}
          {mood === "top" ? (
            <g>
              <path d="M104 114 Q120 136 136 114 Z" fill="#6B1F2A" />
              <path d="M112 126 Q120 132 128 126 Q120 122 112 126 Z" fill="#FF7A8A" />
            </g>
          ) : mood === "traurig" ? (
            <path d="M107 125 Q120 115 133 125" stroke="#6B1F2A" strokeWidth="4" fill="none" strokeLinecap="round" />
          ) : mood === "muede" ? (
            <ellipse cx="120" cy="121" rx="6" ry="7" fill="#6B1F2A" />
          ) : (
            <path d="M107 116 Q120 128 133 116" stroke="#6B1F2A" strokeWidth="4" fill="none" strokeLinecap="round" />
          )}
          {mood === "traurig" && <path d="M146 108 q-5 10 0 12 q5 -2 0 -12 Z" fill="#7FD8FF" />}

          {/* Sonnenbrille */}
          {acc === "sonnenbrille" && (
            <g>
              <rect x="88" y="90" width="28" height="19" rx="8" fill="#17142F" />
              <rect x="124" y="90" width="28" height="19" rx="8" fill="#17142F" />
              <path d="M116 97 H124" stroke="#17142F" strokeWidth="4" />
              <path d="M93 95 l8 0 M129 95 l8 0" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
            </g>
          )}

          {/* Kopf-Ausrüstung */}
          {head === "stirnband" && (
            <g>
              <path d="M71 80 Q120 60 169 80 L169 91 Q120 71 71 91 Z" fill={accent} />
              <path d="M74 86 Q120 67 166 86" stroke="#fff" strokeWidth="2" fill="none" opacity="0.7" />
            </g>
          )}
          {head === "cap" && (
            <g>
              <path d="M70 84 C68 40 172 40 170 84 Z" fill={shade(shirt, -10)} />
              <path d="M70 84 C68 40 172 40 170 84 Z" fill={`url(#torso${uid})`} />
              <path d="M128 80 Q170 72 196 86 Q170 92 128 88 Z" fill={shade(shirt, -40)} />
              <circle cx="120" cy="46" r="5" fill={shade(shirt, -40)} />
            </g>
          )}
          {head === "beanie" && (
            <g>
              <path d="M68 90 C64 36 176 36 172 90 Z" fill="#FF7A5C" />
              {[86, 100, 114, 128, 142, 156].map((x) => (
                <path key={x} d={`M${x} 52 Q${x + 2} 70 ${x} 86`} stroke="#E0573A" strokeWidth="3" fill="none" />
              ))}
              <rect x="66" y="80" width="108" height="16" rx="8" fill="#E0573A" />
              <circle cx="120" cy="36" r="12" fill="#FFF1E8" />
            </g>
          )}
          {head === "kopfhoerer" && (
            <g>
              <path d="M66 100 C60 32 180 32 174 100" stroke="#1B1740" strokeWidth="8" fill="none" strokeLinecap="round" />
              <rect x="54" y="86" width="20" height="32" rx="9" fill="#1B1740" />
              <rect x="166" y="86" width="20" height="32" rx="9" fill="#1B1740" />
              <rect x="57" y="92" width="6" height="20" rx="3" fill={accent} />
              <rect x="177" y="92" width="6" height="20" rx="3" fill={accent} />
            </g>
          )}
          {head === "krone" && (
            <g>
              <path d="M86 56 L94 24 L108 44 L120 16 L132 44 L146 24 L154 56 Z" fill={gold} stroke="#B8860B" strokeWidth="2" strokeLinejoin="round" />
              <circle cx="120" cy="44" r="5" fill="#E0453A" />
              <circle cx="100" cy="48" r="3.5" fill="#5C8DFF" />
              <circle cx="140" cy="48" r="3.5" fill="#3DF2B0" />
            </g>
          )}
        </g>
      </g>

      {mood === "muede" && (
        <g fill="#A9A6D8" fontWeight="800" fontFamily="inherit">
          <text x="180" y="50" fontSize="18">z</text>
          <text x="194" y="32" fontSize="24">Z</text>
        </g>
      )}
      {mood === "top" && (
        <g fill="#FFD23F">
          <path d="M30 60 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4 Z" />
          <path d="M206 40 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z" />
          <path d="M214 120 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" />
        </g>
      )}
    </svg>
  );
}

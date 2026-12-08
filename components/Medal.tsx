"use client";

import { useId } from "react";
import Icon from "./Icon";

/** Sammel-Medaille: Gold mit Glanz, wenn geschafft – sonst dunkle Prägung mit Fortschrittsring. */
export default function Medal({ icon, done, pct = 0, size = 78 }: { icon: string; done: boolean; pct?: number; size?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const c = 2 * Math.PI * 36;
  return (
    <div className="medal" style={{ width: size, height: size }}>
      <svg className="shape" viewBox="0 0 80 80" width={size} height={size} aria-hidden>
        <defs>
          <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF3B0" />
            <stop offset="45%" stopColor="#FFC83D" />
            <stop offset="100%" stopColor="#D98A0B" />
          </linearGradient>
          <linearGradient id={`d${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2A2760" />
            <stop offset="100%" stopColor="#1A1844" />
          </linearGradient>
        </defs>
        {done ? (
          <>
            <circle cx="40" cy="40" r="37" fill="rgba(255,210,63,0.18)" />
            <polygon points="40,5 49,13 61,11 64,23 74,30 69,41 74,52 64,58 61,70 49,68 40,76 31,68 19,70 16,58 6,52 11,41 6,30 16,23 19,11 31,13" fill={`url(#g${uid})`} stroke="#8A5A00" strokeWidth="1.5" strokeLinejoin="round" />
            <circle cx="40" cy="40" r="22" fill="none" stroke="#FFF3B0" strokeWidth="1.5" opacity="0.7" />
            <path d="M24 26 Q32 16 44 16" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
          </>
        ) : (
          <>
            <circle cx="40" cy="40" r="30" fill={`url(#d${uid})`} stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
            <circle cx="40" cy="40" r="36" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="3.5" />
            {pct > 0 && (
              <circle cx="40" cy="40" r="36" fill="none" stroke="var(--xp)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 40 40)" />
            )}
          </>
        )}
      </svg>
      <span className="ic"><Icon name={icon} size={size * 0.34} stroke={2.2} /></span>
    </div>
  );
}

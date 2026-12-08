"use client";

import { ReactNode, useId } from "react";

// Freischaltbare Bühnen-Hintergründe für den Buddy.
function Scene({ stage, uid }: { stage: string; uid: string }) {
  switch (stage) {
    case "park":
      return (
        <>
          <defs>
            <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5AC8FF" />
              <stop offset="100%" stopColor="#B8F1FF" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill={`url(#sky${uid})`} />
          <circle cx="320" cy="62" r="30" fill="#FFE36E" />
          <circle cx="320" cy="62" r="44" fill="#FFE36E" opacity="0.25" />
          <path d="M0 190 Q90 140 190 185 T400 170 V300 H0 Z" fill="#62D99A" />
          <path d="M0 222 Q120 180 240 220 T400 212 V300 H0 Z" fill="#33B877" />
          <g fill="#1F8F58">
            <circle cx="60" cy="176" r="24" />
            <rect x="56" y="186" width="8" height="30" fill="#7A4E2D" />
            <circle cx="352" cy="166" r="20" />
            <rect x="348" y="174" width="8" height="28" fill="#7A4E2D" />
          </g>
          <ellipse cx="200" cy="270" rx="150" ry="24" fill="#2AA166" />
        </>
      );
    case "strand":
      return (
        <>
          <defs>
            <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B2A8C" />
              <stop offset="45%" stopColor="#FF6F7F" />
              <stop offset="100%" stopColor="#FFC56B" />
            </linearGradient>
          </defs>
          <rect width="400" height="300" fill={`url(#sky${uid})`} />
          <circle cx="200" cy="176" r="46" fill="#FFE28A" />
          <rect x="0" y="176" width="400" height="44" fill="#3A6FD8" />
          {[186, 196, 206].map((y, i) => (
            <path key={y} d={`M${40 + i * 30} ${y} h${60 - i * 10} M${250 - i * 20} ${y + 4} h${50}`} stroke="#FFE28A" strokeWidth="3" strokeLinecap="round" opacity={0.7 - i * 0.15} />
          ))}
          <path d="M0 218 Q200 200 400 218 V300 H0 Z" fill="#F4D29C" />
          <path d="M338 226 Q346 150 372 120" stroke="#7A4E2D" strokeWidth="7" fill="none" />
          <path d="M372 120 q-34 -4 -50 14 M372 120 q-8 -30 -36 -36 M372 120 q22 -24 20 -46 M372 120 q30 4 34 22" stroke="#1F8F58" strokeWidth="9" fill="none" strokeLinecap="round" />
        </>
      );
    case "neongym":
      return (
        <>
          <rect width="400" height="300" fill="#120B2E" />
          <g stroke="#FF4FD8" strokeWidth="1.5" opacity="0.55">
            {Array.from({ length: 11 }, (_, i) => (
              <line key={`v${i}`} x1={200} y1={190} x2={-200 + i * 80} y2={300} />
            ))}
            {[210, 230, 258, 292].map((y) => (
              <line key={y} x1="0" y1={y} x2="400" y2={y} />
            ))}
          </g>
          <line x1="0" y1="190" x2="400" y2="190" stroke="#7FD8FF" strokeWidth="2" />
          <g fontWeight="900" fontSize="40" fill="none" stroke="#7FD8FF" strokeWidth="2" opacity="0.9" fontFamily="inherit">
            <text x="200" y="92" textAnchor="middle">GYM</text>
          </g>
          <circle cx="200" cy="80" r="90" fill="#FF4FD8" opacity="0.12" />
          <rect x="40" y="120" width="6" height="70" fill="#7FD8FF" opacity="0.6" />
          <rect x="354" y="120" width="6" height="70" fill="#FF4FD8" opacity="0.6" />
        </>
      );
    case "weltall":
      return (
        <>
          <defs>
            <radialGradient id={`space${uid}`} cx="70%" cy="20%" r="90%">
              <stop offset="0%" stopColor="#3A2A8C" />
              <stop offset="100%" stopColor="#07061A" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill={`url(#space${uid})`} />
          {Array.from({ length: 46 }, (_, i) => (
            <circle key={i} cx={(i * 97) % 400} cy={(i * 53) % 210} r={i % 5 === 0 ? 1.8 : 1} fill="#fff" opacity={0.4 + (i % 3) * 0.2} />
          ))}
          <circle cx="320" cy="70" r="34" fill="#FF7A5C" />
          <ellipse cx="320" cy="70" rx="58" ry="11" fill="none" stroke="#FFD23F" strokeWidth="4" transform="rotate(-18 320 70)" />
          <path d="M0 240 Q200 200 400 240 V300 H0 Z" fill="#3B3570" />
          <circle cx="90" cy="258" r="9" fill="#2A2560" />
          <circle cx="300" cy="262" r="12" fill="#2A2560" />
        </>
      );
    default: // Studio
      return (
        <>
          <defs>
            <radialGradient id={`spot${uid}`} cx="50%" cy="0%" r="95%">
              <stop offset="0%" stopColor="#4B44B8" />
              <stop offset="60%" stopColor="#221E5C" />
              <stop offset="100%" stopColor="#17143F" />
            </radialGradient>
          </defs>
          <rect width="400" height="300" fill={`url(#spot${uid})`} />
          <path d="M150 0 L250 0 L320 300 L80 300 Z" fill="#fff" opacity="0.05" />
          <ellipse cx="200" cy="268" rx="150" ry="26" fill="#2E2970" />
        </>
      );
  }
}

export default function BuddyStage({
  stage = "studio",
  children,
  height = 300,
  className = "",
}: {
  stage?: string;
  children: ReactNode;
  height?: number;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div className={`stage ${className}`} style={{ height }}>
      <svg className="stage-bg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <Scene stage={stage} uid={uid} />
      </svg>
      <div className="stage-fg">{children}</div>
    </div>
  );
}

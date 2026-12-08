// Eigenes Icon-Set (24er-Raster, 2px Linien, runde Enden) – ersetzt alle Emojis in der Oberfläche.
import type { CSSProperties } from "react";

const P: Record<string, string> = {
  bolt: "M13 2 4 14h7l-1 8 9-12h-7l1-8Z",
  flame: "M12 22c4.4 0 7-2.8 7-6.6 0-3.6-2.4-5.7-3.6-8.6-.5 1.7-1.3 2.8-2.4 3.4.2-3.3-1.2-6.2-4-8.2.3 3.4-1.6 5.3-3.1 7.2C4.6 11.2 5 13 5 15.4 5 19.2 7.6 22 12 22Z M12 22c-1.9 0-3-1.3-3-3 0-2.2 2-3 3-5 1 2 3 2.8 3 5 0 1.7-1.1 3-3 3Z",
  trophy: "M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0V4Z M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11 M17 6h3v1.5A3.5 3.5 0 0 1 16.5 11",
  dumbbell: "M6.5 6.5v11 M17.5 6.5v11 M3.5 9v6 M20.5 9v6 M6.5 12h11",
  target: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M12 12h.01",
  calendar: "M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12Z M8 3v4 M16 3v4 M4 10h16",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 7v5l3 2",
  check: "m5 12.5 4.5 4.5L19 7.5",
  chevron: "m9 5 7 7-7 7",
  back: "m15 5-7 7 7 7",
  close: "M6 6l12 12 M18 6 6 18",
  plus: "M12 5v14 M5 12h14",
  minus: "M5 12h14",
  swap: "M7 4 3 8l4 4 M3 8h14 M17 20l4-4-4-4 M21 16H7",
  trash: "M4 7h16 M9 7V4.5h6V7 M6.5 7l1 13h9l1-13",
  up: "m6 15 6-6 6 6",
  down: "m6 9 6 6 6-6",
  users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M2.5 21c.7-3.8 3.3-6 6.5-6s5.8 2.2 6.5 6 M16.5 11.5a3 3 0 1 0-1-5.8 M17.5 15.2c2.2.4 3.7 2.2 4 5",
  user: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z M4 21c.8-4 4-6.5 8-6.5s7.2 2.5 8 6.5",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z",
  play: "M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5Z",
  pause: "M7 4h3v16H7z M14 4h3v16h-3z",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z",
  lock: "M6 11h12v10H6z M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11",
  crown: "M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8Z",
  shirt: "M8 3 3 6l2.5 4L7 9.2V21h10V9.2l1.5.8L21 6l-5-3a4 4 0 0 1-8 0Z",
  star: "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z",
  sunrise: "M12 3v4 M4.6 9.6l1.8 1.8 M19.4 9.6l-1.8 1.8 M3 18h18 M7 18a5 5 0 0 1 10 0 M2 22h20",
  moon: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z",
  chat: "M4 5h16v11H9l-5 4V5Z M8 9.5h8 M8 12.5h5",
  handshake: "M3 11l4-4 4 2 4-3 6 5 M3 11l5 5c.8.8 2 .8 2.8 0 M8 13.5l2.5 2.5c.8.8 2 .8 2.8 0l3.7-3.7 M11 9l3 3",
  medal: "M8 3h8l-2 6h-4L8 3Z M12 22a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z m0-8.5 1 2.2 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3 1-2.2Z",
  steps: "M5 20h4v-4h4v-4h4V8h3",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 11v5 M12 7.5h.01",
  list: "M9 6h11 M9 12h11 M9 18h11 M4.5 6h.01 M4.5 12h.01 M4.5 18h.01",
  focus: "M4 9V5h4 M20 9V5h-4 M4 15v4h4 M20 15v4h-4 M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  hanger: "M12 6a2 2 0 1 1 2-2 M12 6v2l9 6.5c.8.6.4 1.5-.5 1.5h-17c-.9 0-1.3-.9-.5-1.5L12 8",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z M21 21l-4.3-4.3",
  edit: "M4 20h4L19 9l-4-4L4 16v4Z M14 6l4 4",
  heart: "M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.3 4.5 4.5 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z",
  logout: "M14 4h5v16h-5 M10 8l-4 4 4 4 M6 12h10",
};

export type IconName = keyof typeof P;

export default function Icon({
  name,
  size = 22,
  stroke = 2,
  fill = false,
  className,
  style,
  title,
}: {
  name: IconName | string;
  size?: number;
  stroke?: number;
  fill?: boolean;
  className?: string;
  style?: CSSProperties;
  title?: string;
}) {
  const d = P[name] ?? P.sparkle;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
    >
      {title && <title>{title}</title>}
      <path d={d} />
    </svg>
  );
}

/** Icons für Erfolge (statt Emojis) */
export const ACHIEVEMENT_ICONS: Record<string, IconName> = {
  erstes_training: "steps",
  drei_trainings: "flame",
  zehn_trainings: "dumbbell",
  zwanzig_trainings: "trophy",
  wochenziel: "target",
  serie_2: "calendar",
  serie_4: "medal",
  fruehaufsteher: "sunrise",
  nachteule: "moon",
  check_in: "chat",
  erster_freund: "handshake",
};

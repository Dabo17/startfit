"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon from "./Icon";

const left = [
  { href: "/buddy", label: "Buddy", icon: "user" },
  { href: "/plan", label: "Plan", icon: "calendar" },
];
const right = [
  { href: "/fortschritt", label: "Erfolge", icon: "trophy" },
  { href: "/freunde", label: "Freunde", icon: "users" },
];

export default function BottomNav() {
  const path = usePathname() ?? "";
  const item = (i: { href: string; label: string; icon: string }) => {
    const active = path === i.href || path.startsWith(i.href + "/");
    return (
      <Link key={i.href} href={i.href} className={active ? "active" : ""} aria-current={active ? "page" : undefined}>
        <Icon name={i.icon} />
        {i.label}
      </Link>
    );
  };
  return (
    <nav className="nav" aria-label="Hauptnavigation">
      <div className="nav-inner">
        {left.map(item)}
        <Link href="/training" className="fab" aria-label="Nächstes Training starten">
          <span className="fab-btn">
            <Icon name="play" fill stroke={0} size={26} />
          </span>
        </Link>
        {right.map(item)}
      </div>
    </nav>
  );
}

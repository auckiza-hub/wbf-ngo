"use client";

import { Home, Search, Heart, CalendarDays, UserRound } from "@/components/icons";
import { useSite } from "./context";

export function MobileDock({ path }: { path: string }) {
  const { user } = useSite();
  const page = path.split("/").filter(Boolean)[0] || "home";
  const items = [
    { label: "Home", href: "/", icon: Home, active: page === "home" },
    { label: "Search", href: "/search/", icon: Search, active: page === "search" },
    { label: "Contribute", href: "/donate/", icon: Heart, active: ["donate", "donate-now"].includes(page), primary: true },
    { label: "Events", href: "/upcoming-events/", icon: CalendarDays, active: ["events", "upcoming-events", "workshops", "past-events"].includes(page) },
    { label: "Account", href: user ? "/user/" : "/login/", icon: UserRound, active: ["user", "login", "register", "forgot-password", "reset-password"].includes(page) },
  ];
  return (
    <nav className="mobile-dock" aria-label="Mobile shortcuts">
      {items.map(({ label, href, icon: Icon, active, primary }) => (
        <a key={label} href={href} className={primary ? "mobile-dock-primary" : undefined} aria-current={active ? "page" : undefined}>
          <span className="mobile-dock-icon"><Icon size={22} strokeWidth={1.8} aria-hidden="true" /></span>
          <span className="mobile-dock-label">{label}</span>
        </a>
      ))}
    </nav>
  );
}

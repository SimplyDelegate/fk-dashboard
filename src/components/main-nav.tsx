"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { ChartIcon, ChecklistIcon, FolderIcon, HomeIcon, LetterIcon, PeopleIcon, PhoneIcon } from "./icons";

type NavItem = { href: string; label: string; icon: ComponentType<{ size?: number }> };

const ITEMS: NavItem[] = [
  { href: "/", label: "Übersicht", icon: HomeIcon },
  { href: "/firmen", label: "Kunden", icon: PeopleIcon },
  { href: "/firmen/anrufe", label: "Anrufe", icon: PhoneIcon },
  { href: "/firmen/e-rechnung", label: "E-Rechnung", icon: LetterIcon },
  { href: "/aufgaben", label: "Aufgaben", icon: ChecklistIcon },
  { href: "/projekte", label: "Projekte", icon: FolderIcon },
  { href: "/umsatz", label: "Umsatz", icon: ChartIcon },
];

/** The most specific item wins, so /firmen/anrufe does not also light up "Kunden". */
function activeHref(pathname: string | null): string | null {
  if (pathname === null) return null;
  let best: string | null = null;
  for (const item of ITEMS) {
    const matches = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
    if (matches && (best === null || item.href.length > best.length)) best = item.href;
  }
  return best;
}

export function MainNav({ variant }: { variant: "sidebar" | "bar" }) {
  return <NavLinks pathname={usePathname()} variant={variant} />;
}

/** Static variant without active state, used as Suspense fallback during prerendering. */
export function NavLinks({ pathname, variant }: { pathname: string | null; variant: "sidebar" | "bar" }) {
  const active = activeHref(pathname);
  const sidebar = variant === "sidebar";

  return (
    <nav aria-label="Hauptnavigation">
      <ul className={sidebar ? "flex flex-col gap-0.5" : "flex gap-1 overflow-x-auto"}>
        {ITEMS.map((item) => {
          const isActive = item.href === active;
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-lg text-[0.875rem] whitespace-nowrap transition-colors ${
                  sidebar ? "px-2.5 py-[0.3125rem]" : "px-3 py-1.5"
                } ${isActive ? "bg-ink/[0.08] font-medium text-ink" : "text-ink-soft hover:bg-ink/[0.05] hover:text-ink"}`}
              >
                <span className={isActive ? "text-accent" : "text-ink-soft"}>
                  <Icon size={sidebar ? 17 : 15} />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

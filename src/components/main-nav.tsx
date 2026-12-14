"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "Übersicht" },
  { href: "/firmen", label: "Firmen" },
  { href: "/aufgaben", label: "Aufgaben" },
  { href: "/projekte", label: "Projekte" },
  { href: "/umsatz", label: "Umsatz" },
] as const;

export function MainNav() {
  return <NavLinks pathname={usePathname()} />;
}

/** Static variant without active state, used as Suspense fallback during prerendering. */
export function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Hauptnavigation">
      <ul className="flex gap-1 overflow-x-auto">
        {ITEMS.map((item) => {
          const active = pathname !== null && (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`block border-b-2 px-3 py-2 text-sm transition-colors ${
                  active
                    ? "border-ink font-medium text-ink"
                    : "border-transparent text-ink-soft hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

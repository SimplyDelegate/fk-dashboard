"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import { leadGroupPath, type LeadGroup, type LeadGroupKind } from "@/lib/crm";
import { ChartIcon, ChecklistIcon, FolderIcon, HomeIcon, LetterIcon, ListIcon, PeopleIcon, PhoneIcon, StackIcon } from "./icons";
import { NewLeadGroup } from "./new-lead-group";

type IconType = ComponentType<{ size?: number }>;
type NavItem = { href: string; label: string; icon: IconType };

const TOP: NavItem[] = [
  { href: "/", label: "Übersicht", icon: HomeIcon },
  { href: "/firmen", label: "Kunden", icon: PeopleIcon },
];

const BOTTOM: NavItem[] = [
  { href: "/aufgaben", label: "Aufgaben", icon: ChecklistIcon },
  { href: "/projekte", label: "Projekte", icon: FolderIcon },
  { href: "/umsatz", label: "Umsatz", icon: ChartIcon },
];

const GROUP_ICON: Record<LeadGroupKind, IconType> = { call: PhoneIcon, mail: LetterIcon, list: ListIcon };

/** The most specific item wins, so /leads/anrufe does not also light up anything shorter. */
function activeHref(pathname: string | null, hrefs: string[]): string | null {
  if (pathname === null) return null;
  let best: string | null = null;
  for (const href of hrefs) {
    const matches = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
    if (matches && (best === null || href.length > best.length)) best = href;
  }
  return best;
}

export function MainNav({ variant, groups }: { variant: "sidebar" | "bar"; groups: LeadGroup[] }) {
  return <NavLinks pathname={usePathname()} variant={variant} groups={groups} />;
}

/** Static variant without active state, used as Suspense fallback. */
export function NavLinks({
  pathname,
  variant,
  groups,
}: {
  pathname: string | null;
  variant: "sidebar" | "bar";
  groups: LeadGroup[];
}) {
  const groupItems: NavItem[] = groups.map((g) => ({ href: leadGroupPath(g), label: g.name, icon: GROUP_ICON[g.kind] }));
  const active = activeHref(pathname, [...TOP, ...groupItems, ...BOTTOM].map((i) => i.href));

  if (variant === "bar") {
    return (
      <nav aria-label="Hauptnavigation">
        <ul className="flex gap-1 overflow-x-auto">
          {[...TOP, ...groupItems, ...BOTTOM].map((item) => (
            <li key={item.href}>
              <NavLink item={item} active={item.href === active} variant="bar" />
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  const leadsOpen = groupItems.some((i) => i.href === active);
  return (
    <nav aria-label="Hauptnavigation">
      <ul className="flex flex-col gap-0.5">
        {TOP.map((item) => (
          <li key={item.href}>
            <NavLink item={item} active={item.href === active} variant="sidebar" />
          </li>
        ))}

        {/* Leads: a section like a Finder sidebar group, with its lists indented below. */}
        <li className="pt-0.5">
          <Link
            href={groupItems[0]?.href ?? "/leads"}
            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-[0.3125rem] text-[0.875rem] transition-colors hover:bg-ink/[0.05] ${
              leadsOpen ? "font-medium text-ink" : "text-ink-soft hover:text-ink"
            }`}
          >
            <span className={leadsOpen ? "text-accent" : "text-ink-soft"}>
              <StackIcon size={17} />
            </span>
            Leads
          </Link>
          <ul aria-label="Lead-Gruppen" className="mt-0.5 ml-[1.0625rem] flex flex-col gap-0.5 border-l border-line pl-2">
            {groupItems.map((item) => (
              <li key={item.href}>
                <NavLink item={item} active={item.href === active} variant="sidebar" nested />
              </li>
            ))}
            <li>
              <NewLeadGroup />
            </li>
          </ul>
        </li>

        <li aria-hidden="true" className="h-1.5" />
        {BOTTOM.map((item) => (
          <li key={item.href}>
            <NavLink item={item} active={item.href === active} variant="sidebar" />
          </li>
        ))}
      </ul>
    </nav>
  );
}

function NavLink({ item, active, variant, nested = false }: { item: NavItem; active: boolean; variant: "sidebar" | "bar"; nested?: boolean }) {
  const Icon = item.icon;
  const sidebar = variant === "sidebar";
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={`flex items-center rounded-lg whitespace-nowrap transition-colors ${
        sidebar ? (nested ? "gap-2 px-2 py-1 text-[0.8125rem]" : "gap-2.5 px-2.5 py-[0.3125rem] text-[0.875rem]") : "gap-2.5 px-3 py-1.5 text-[0.875rem]"
      } ${active ? "bg-accent/[0.1] font-medium text-accent" : "text-ink-soft hover:bg-ink/[0.05] hover:text-ink"}`}
    >
      <span className={active ? "text-accent" : "text-ink-soft"}>
        <Icon size={sidebar ? (nested ? 15 : 17) : 15} />
      </span>
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { DueDate } from "@/components/due-date";
import { FocusMark } from "@/components/focus-mark";
import { BlockIcon, ChevronIcon, LetterIcon, PhoneIcon } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";
import { formatAgo } from "@/lib/dates";
import { STALE_AFTER_DAYS } from "@/lib/crm";
import type { LeadRow, LeadSort, ListMode } from "@/lib/leads";
import { addToCallList, markMailed } from "@/app/actions/leads";
import { formatShortDate } from "@/lib/dates";
import { NextStep, OwnerAvatar, PriorityBadge, StageBadge } from "./badges";

export type SortLink = { href: string; active: boolean; dir: "asc" | "desc" };

type Column = { key: string; label: string; sort?: LeadSort; className?: string };

const COLUMNS: Record<ListMode, Column[]> = {
  register: [
    { key: "name", label: "Firma", sort: "name" },
    { key: "prio", label: "Prio", sort: "prio", className: "w-14 text-center" },
    { key: "stufe", label: "Stufe", sort: "stufe", className: "w-28" },
    { key: "kontakt", label: "Ansprechpartner", className: "w-56" },
    { key: "schritt", label: "Nächster Schritt", className: "w-48" },
    { key: "faellig", label: "Fällig", sort: "faellig", className: "w-40" },
    { key: "letzter", label: "Letzter Kontakt", sort: "kontakt", className: "w-28" },
    { key: "wer", label: "", className: "w-10" },
  ],
  mail: [
    { key: "name", label: "Firma", sort: "name" },
    { key: "prio", label: "Prio", sort: "prio", className: "w-14 text-center" },
    { key: "stufe", label: "Stufe", sort: "stufe", className: "w-28" },
    { key: "kontakt", label: "Ansprechpartner", className: "w-64" },
    { key: "versand", label: "Flyer", className: "w-36" },
    { key: "letzter", label: "Letzter Kontakt", sort: "kontakt", className: "w-28" },
    { key: "wer", label: "", className: "w-10" },
  ],
};

export function LeadTable({
  rows,
  today,
  hrefFor,
  sortLinks,
  variant = "register",
  showGroup = true,
}: {
  showGroup?: boolean;
  variant?: ListMode;
  rows: LeadRow[];
  today: string;
  /** Link that opens a lead's window, keeping the list state. Keyed by lead id. */
  hrefFor: Record<string, string>;
  sortLinks: Partial<Record<LeadSort, SortLink>>;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [cursor, setCursor] = useState<number | null>(null);
  const ids = useMemo(() => rows.map((r) => r.id), [rows]);
  const allSelected = selected.size > 0 && selected.size === rows.length;

  // Keyboard: j/k or arrows move, Enter opens, x selects.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (document.querySelector("dialog[open]")) return;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "j" || event.key === "ArrowDown") {
        event.preventDefault();
        setCursor((c) => Math.min((c ?? -1) + 1, ids.length - 1));
      } else if (event.key === "k" || event.key === "ArrowUp") {
        event.preventDefault();
        setCursor((c) => Math.max((c ?? 1) - 1, 0));
      } else if (event.key === "Enter" && cursor !== null && ids[cursor]) {
        router.push(hrefFor[ids[cursor]], { scroll: false });
      } else if (event.key === "x" && cursor !== null && ids[cursor]) {
        toggle(ids[cursor]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (cursor === null) return;
    document.getElementById(`lead-${ids[cursor]}`)?.scrollIntoView({ block: "nearest" });
  }, [cursor, ids]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const staleBefore = Date.now() - STALE_AFTER_DAYS * 86_400_000;

  return (
    <>
      {/* Desktop: a macOS table view */}
      <div className="hidden overflow-hidden rounded-xl bg-paper shadow-panel md:block">
        <table className="w-full table-fixed text-left text-[0.8125rem]">
          <thead className="sticky top-0 z-10">
            <tr className="glass border-b border-line text-xs text-ink-soft">
              <th scope="col" className="w-10 py-2 pl-3">
                <input
                  type="checkbox"
                  aria-label="Alle auswählen"
                  checked={allSelected}
                  onChange={() => setSelected(allSelected ? new Set() : new Set(ids))}
                  className="size-3.5 align-middle"
                />
              </th>
              {COLUMNS[variant].map((column) => {
                const link = column.sort ? sortLinks[column.sort] : undefined;
                return (
                  <th
                    key={column.key}
                    scope="col"
                    className={`py-2 pr-3 font-medium ${column.className ?? ""}`}
                    aria-sort={link?.active ? (link.dir === "asc" ? "ascending" : "descending") : undefined}
                  >
                    {link ? (
                      <Link href={link.href} scroll={false} className="inline-flex items-center gap-1 hover:text-ink">
                        {column.label}
                        <span className={link.active ? "text-ink" : "text-transparent"}>
                          <ChevronIcon size={11} direction={link.active && link.dir === "desc" ? "down" : "up"} />
                        </span>
                      </Link>
                    ) : (
                      <span>{column.label || <span className="sr-only">Verantwortlich</span>}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const isSelected = selected.has(row.id);
              const isCursor = cursor === index;
              const stale =
                row.status === "lead" &&
                ["contacted", "meeting", "proposal"].includes(row.lead_stage) &&
                (!row.last_activity_at || new Date(row.last_activity_at).getTime() < staleBefore);
              return (
                <tr
                  key={row.id}
                  id={`lead-${row.id}`}
                  onClick={(event) => {
                    if ((event.target as HTMLElement).closest("a, input, button, label")) return;
                    router.push(hrefFor[row.id], { scroll: false });
                  }}
                  className={`group h-11 cursor-default border-b border-line/60 last:border-0 ${
                    isSelected ? "bg-accent-soft" : index % 2 === 1 ? "bg-sheet/70" : ""
                  } ${isCursor ? "outline-2 -outline-offset-2 outline-accent" : ""} hover:bg-accent-soft/60`}
                >
                  <td className="pl-3">
                    <input
                      type="checkbox"
                      aria-label={`${row.name} auswählen`}
                      checked={isSelected}
                      onChange={() => toggle(row.id)}
                      className="size-3.5 align-middle"
                    />
                  </td>
                  {COLUMNS[variant].map((column) => (
                    <Cell key={column.key} column={column.key} row={row} today={today} href={hrefFor[row.id]} stale={stale} showGroup={showGroup} showPhone={variant !== "mail"} />
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Phone: a simple list */}
      <ul className="divide-y divide-line overflow-hidden rounded-xl bg-paper shadow-panel md:hidden">
        {rows.map((row) => (
          <li key={row.id}>
            <Link href={hrefFor[row.id]} scroll={false} className="flex items-center gap-3 px-4 py-3 active:bg-sheet">
              <PriorityBadge priority={row.priority} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{row.name}</span>
                <span className="block truncate text-xs text-muted">
                  {[row.contact?.name, row.city].filter(Boolean).join(" · ")}
                </span>
              </span>
              <span className="flex flex-col items-end gap-1">
                <StageBadge stage={row.lead_stage} />
                <span className="text-xs">
                  {variant === "mail" ? (
                    row.last_mailed_on ? (
                      <span className="text-ok tabular">Flyer {formatShortDate(row.last_mailed_on)}</span>
                    ) : (
                      <span className="text-muted">Flyer offen</span>
                    )
                  ) : (
                    <DueDate due={row.next_step_due} today={today} />
                  )}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Floating action bar for a selection */}
      {selected.size > 0 ? (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-30 flex justify-center px-4">
          <form
            action={async (formData) => {
              await (variant === "mail" ? markMailed(formData) : addToCallList(formData));
              setSelected(new Set());
            }}
            className="glass pointer-events-auto flex items-center gap-3 rounded-full py-1.5 pr-1.5 pl-4 text-[0.8125rem] shadow-window"
          >
            {[...selected].map((id) => (
              <input key={id} type="hidden" name="ids" value={id} />
            ))}
            <span className="font-medium tabular">{selected.size} ausgewählt</span>
            <button type="button" onClick={() => setSelected(new Set())} className="text-accent hover:underline">
              Aufheben
            </button>
            {variant === "mail" ? (
              <SubmitButton pendingLabel="Wird eingetragen …">
                <LetterIcon size={14} />
                Flyer heute versendet
              </SubmitButton>
            ) : (
              <SubmitButton pendingLabel="Wird gesetzt …">
                <PhoneIcon size={14} />
                Auf die Anrufliste
              </SubmitButton>
            )}
          </form>
        </div>
      ) : null}
    </>
  );
}

function Cell({
  column,
  row,
  today,
  href,
  stale,
  showGroup,
  showPhone,
}: {
  column: string;
  row: LeadRow;
  today: string;
  href: string;
  stale: boolean;
  showGroup: boolean;
  showPhone: boolean;
}) {
  switch (column) {
    case "name":
      return (
        <td className="py-1.5 pr-3">
          <Link href={href} scroll={false} className="flex min-w-0 items-center gap-1.5 font-medium text-ink">
            {row.is_focus ? <FocusMark /> : null}
            <span className="truncate">{row.name}</span>
            {row.do_not_contact ? (
              <span title="Werbewiderspruch: nicht kontaktieren" className="shrink-0 text-signal">
                <BlockIcon size={13} />
                <span className="sr-only">Nicht kontaktieren</span>
              </span>
            ) : null}
          </Link>
          <span className="block truncate text-xs text-muted">
            {[row.industry, row.city, showGroup ? row.group?.name : null].filter(Boolean).join(" · ") || "\u00a0"}
          </span>
        </td>
      );
    case "prio":
      return (
        <td className="pr-3 text-center">
          <PriorityBadge priority={row.priority} />
        </td>
      );
    case "stufe":
      return (
        <td className="pr-3">
          <StageBadge stage={row.lead_stage} />
        </td>
      );
    case "kontakt":
      return (
        <td className="py-1.5 pr-3">
          {row.contact?.name ? (
            <>
              <span className="block truncate">{row.contact.name}</span>
              {showPhone ? (
                <PhoneLine phone={row.contact.phone ?? row.phone} />
              ) : (
                <span className="block truncate text-xs text-muted">{row.contact.role ?? "\u00a0"}</span>
              )}
            </>
          ) : (
            <PhoneLine phone={row.phone} fallback />
          )}
        </td>
      );
    case "schritt":
      return (
        <td className="pr-3 text-ink-soft">
          <NextStep kind={row.next_step_kind} text={row.next_step} />
        </td>
      );
    case "faellig":
      return (
        <td className="pr-3">
          <DueDate due={row.next_step_due} today={today} />
        </td>
      );
    case "versand":
      return (
        <td className="pr-3">
          {row.last_mailed_on ? (
            <span className="inline-flex items-center gap-1.5 text-ok">
              <LetterIcon size={13} />
              <span className="tabular">{formatShortDate(row.last_mailed_on)}</span>
            </span>
          ) : (
            <span className="text-muted">offen</span>
          )}
        </td>
      );
    case "letzter":
      return (
        <td className={`pr-3 tabular ${stale ? "font-medium text-warn" : "text-ink-soft"}`}>
          {row.last_activity_at ? formatAgo(row.last_activity_at, today) : <span className="text-muted">nie</span>}
        </td>
      );
    case "wer":
      return (
        <td className="pr-3">
          <OwnerAvatar name={row.owner?.name} />
        </td>
      );
    default:
      return <td />;
  }
}

function PhoneLine({ phone, fallback = false }: { phone: string | null; fallback?: boolean }) {
  if (!phone) {
    return fallback ? <span className="text-muted">–</span> : <span className="block text-xs text-muted">keine Nummer</span>;
  }
  return <span className="block truncate text-xs text-ink-soft tabular">{phone}</span>;
}

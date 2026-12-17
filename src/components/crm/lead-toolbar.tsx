"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { SearchIcon } from "@/components/icons";
import { LEAD_CHANNELS, LEAD_CHANNEL_LABEL, LEAD_STAGES, LEAD_STAGE_LABEL, PRIORITIES } from "@/lib/crm";

type Option = { value: string; label: string };

/**
 * Search field and filter pop-ups above the list. Every change is written to
 * the URL, so a filtered view can be bookmarked and the back button works.
 */
export function LeadToolbar({ industries, channelFilter, members }: { industries: string[]; channelFilter: boolean; members: Option[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("seite");
    next.delete("lead");
    const search = next.toString();
    startTransition(() => router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false }));
  }

  // Debounced search while typing.
  const current = params.get("q") ?? "";
  useEffect(() => {
    if (q.trim() === current) return;
    const timer = setTimeout(() => update({ q: q.trim() || null }), 250);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  // "/" focuses the search, as in many Mac apps' toolbars.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
      if (event.key === "/" && !typing && !document.querySelector("dialog[open]")) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filters: { key: string; label: string; options: Option[] }[] = [
    ...(channelFilter
      ? [{ key: "kanal", label: "Bereich", options: LEAD_CHANNELS.map((c) => ({ value: c, label: LEAD_CHANNEL_LABEL[c] })) }]
      : []),
    { key: "prio", label: "Priorität", options: PRIORITIES.map((p) => ({ value: p, label: `Prio ${p}` })) },
    { key: "stufe", label: "Stufe", options: LEAD_STAGES.map((s) => ({ value: s, label: LEAD_STAGE_LABEL[s] })) },
    { key: "gewerk", label: "Gewerk", options: industries.map((i) => ({ value: i, label: i })) },
    { key: "wer", label: "Verantwortlich", options: members },
  ];
  const active = filters.filter((f) => params.get(f.key));

  return (
    <div className="flex flex-wrap items-center gap-2" aria-busy={pending}>
      <label className="relative flex w-full items-center sm:w-72">
        <span className="sr-only">Suchen</span>
        <span className="pointer-events-none absolute left-2.5 text-muted">
          <SearchIcon size={14} />
        </span>
        <input
          ref={inputRef}
          type="search"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="Firma, Person, Ort, PLZ"
          className="w-full rounded-lg bg-well py-1.5 pr-8 pl-8 text-[0.875rem] text-ink placeholder:text-muted focus:bg-paper focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_45%,transparent)] focus:outline-none"
        />
        <kbd className="pointer-events-none absolute right-2 hidden rounded border border-line px-1 text-[0.6875rem] text-muted sm:block">/</kbd>
      </label>

      {filters.map((filter) => {
        const value = params.get(filter.key) ?? "";
        return (
          <label key={filter.key} className="relative">
            <span className="sr-only">{filter.label}</span>
            <select
              value={value}
              onChange={(event) => update({ [filter.key]: event.target.value || null })}
              className={`appearance-none rounded-full py-1 pr-7 pl-3 text-[0.8125rem] transition-colors focus:outline-none focus-visible:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_45%,transparent)] ${
                value ? "bg-accent text-white" : "bg-paper text-ink shadow-control hover:bg-sheet"
              }`}
            >
              <option value="">{filter.label}</option>
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <svg aria-hidden="true" viewBox="0 0 10 10" className={`pointer-events-none absolute top-1/2 right-2.5 size-2.5 -translate-y-1/2 ${value ? "text-white" : "text-muted"}`}>
              <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </label>
        );
      })}

      {active.length > 0 || current ? (
        <button
          type="button"
          onClick={() => {
            setQ("");
            update(Object.fromEntries([...filters.map((f) => [f.key, null]), ["q", null]]));
          }}
          className="text-[0.8125rem] text-accent hover:underline"
        >
          Zurücksetzen
        </button>
      ) : null}
    </div>
  );
}

import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { FilterTabs } from "@/components/filter-tabs";
import { ListSkeleton } from "@/components/list-skeleton";
import { PageHeader } from "@/components/page-header";
import { getMembers } from "@/lib/dal";
import type { LeadGroup } from "@/lib/crm";
import { todayIso } from "@/lib/dates";
import {
  LEAD_SORTS,
  PAGE_SIZE,
  countLeadViews,
  leadListHref,
  listIndustries,
  listLeadGroups,
  listLeads,
  parseLeadQuery,
  viewsFor,
  type LeadQuery,
  type LeadSort,
  type ListMode,
} from "@/lib/leads";
import { LeadTable, type SortLink } from "./lead-table";
import { LeadToolbar } from "./lead-toolbar";
import { LeadWindow } from "./lead-window";

/**
 * A searchable lead list with tabs and the lead window on top. Used by the
 * customer register (/firmen, all companies) and by every list or mailing
 * group (/leads/<group>).
 */
export function LeadListPage({
  base,
  mode,
  group = null,
  title,
  eyebrow,
  params,
  headerExtra,
}: {
  base: string;
  mode: ListMode;
  group?: LeadGroup | null;
  title: string;
  eyebrow: string;
  params: Record<string, string | string[] | undefined>;
  headerExtra?: ReactNode;
}) {
  const query = parseLeadQuery(params, mode, group?.id ?? null);
  const lead = typeof params.lead === "string" ? params.lead : null;

  return (
    <>
      <PageHeader title={title} eyebrow={eyebrow} action={{ href: leadListHref(base, query, { lead: "neu" }), label: "Neuer Lead" }}>
        {headerExtra}
      </PageHeader>

      <div className="mt-5">
        <Suspense fallback={<div className="h-8" />}>
          <Toolbar group={group?.id ?? null} />
        </Suspense>
      </div>

      <Suspense key={JSON.stringify(query)} fallback={<ListSkeleton rows={10} />}>
        <LeadList query={query} base={base} />
      </Suspense>

      {lead ? (
        <Suspense fallback={null}>
          <LeadWindow lead={lead} closeHref={leadListHref(base, query)} returnTo={base} />
        </Suspense>
      ) : null}
    </>
  );
}

async function Toolbar({ group }: { group: string | null }) {
  const [industries, members, groups] = await Promise.all([listIndustries(group), getMembers(), listLeadGroups()]);
  return (
    <LeadToolbar
      industries={industries}
      groups={group ? null : groups.map((g) => ({ value: g.id, label: g.name }))}
      members={members.map((m) => ({ value: m.id, label: m.name }))}
    />
  );
}

async function LeadList({ query, base }: { query: LeadQuery; base: string }) {
  const [{ rows, total }, counts] = await Promise.all([listLeads(query), countLeadViews(query.mode, query.group)]);
  const today = todayIso();

  const hrefFor = Object.fromEntries(rows.map((r) => [r.id, leadListHref(base, query, { lead: r.id })]));
  const sortLinks = Object.fromEntries(
    LEAD_SORTS.map((sort): [LeadSort, SortLink] => {
      const active = query.sort === sort;
      const dir = active && query.dir === "asc" ? "desc" : "asc";
      return [sort, { href: leadListHref(base, { ...query, sort, dir, page: 1 }), active, dir: active ? query.dir : "asc" }];
    }),
  );
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(query.q || query.priority || query.stage || query.industry || (!query.groupFixed && query.group) || query.owner);

  return (
    <>
      <FilterTabs
        label="Ansichten"
        current={query.view}
        items={viewsFor(query.mode).map((v) => ({
          value: v.value,
          label: v.label,
          count: counts[v.value],
          href: leadListHref(base, { ...query, view: v.value, page: 1 }),
        }))}
      />

      <div className="mt-4">
        {rows.length === 0 ? (
          <div className="rounded-xl bg-sheet px-6 py-16 text-center">
            <p className="font-medium">{filtered ? "Nichts gefunden." : "Hier ist gerade nichts."}</p>
            <p className="mt-1 text-[0.8125rem] text-muted">
              {filtered ? "Suche oder Filter anpassen." : "Andere Ansicht wählen oder einen Lead anlegen."}{" "}
              <Link href={leadListHref(base, { mode: query.mode, view: "alle", group: query.group, groupFixed: query.groupFixed })} className="link">Alle anzeigen</Link>
            </p>
          </div>
        ) : (
          <LeadTable rows={rows} today={today} hrefFor={hrefFor} sortLinks={sortLinks} variant={query.mode} showGroup={!query.groupFixed} />
        )}
      </div>

      <div className="mt-3 flex items-center justify-between text-[0.8125rem] text-muted">
        <p className="tabular">
          {total === 1 ? "1 Eintrag" : `${total} Einträge`}
          {pages > 1 ? ` · Seite ${query.page} von ${pages}` : ""}
        </p>
        {pages > 1 ? (
          <div className="flex gap-2">
            {query.page > 1 ? (
              <Link href={leadListHref(base, { ...query, page: query.page - 1 })} className="btn-quiet">Zurück</Link>
            ) : null}
            {query.page < pages ? (
              <Link href={leadListHref(base, { ...query, page: query.page + 1 })} className="btn-quiet">Weiter</Link>
            ) : null}
          </div>
        ) : (
          <p className="hidden sm:block">
            <kbd className="rounded border border-line px-1">j</kbd> <kbd className="rounded border border-line px-1">k</kbd> blättern ·{" "}
            <kbd className="rounded border border-line px-1">↵</kbd> öffnen · <kbd className="rounded border border-line px-1">x</kbd> auswählen
          </p>
        )}
      </div>
    </>
  );
}

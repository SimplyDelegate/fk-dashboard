import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterTabs } from "@/components/filter-tabs";
import { ListSkeleton } from "@/components/list-skeleton";
import { PageHeader } from "@/components/page-header";
import { LeadTable, type SortLink } from "@/components/crm/lead-table";
import { LeadToolbar } from "@/components/crm/lead-toolbar";
import { LeadWindow } from "@/components/crm/lead-window";
import { getMembers } from "@/lib/dal";
import { todayIso } from "@/lib/dates";
import {
  LEAD_SORTS,
  LEAD_VIEWS,
  PAGE_SIZE,
  countLeadViews,
  leadListHref,
  listFilterOptions,
  listLeads,
  parseLeadQuery,
  type LeadQuery,
  type LeadSort,
} from "@/lib/leads";

export const metadata: Metadata = { title: "Kunden" };

const BASE = "/firmen";

export default async function CompaniesPage({ searchParams }: PageProps<"/firmen">) {
  const params = await searchParams;
  const query = parseLeadQuery(params);
  const lead = typeof params.lead === "string" ? params.lead : null;
  const listHref = leadListHref(BASE, query);

  return (
    <>
      <PageHeader title="Kunden" eyebrow="Leads und Kunden an einem Ort" action={{ href: leadListHref(BASE, query, { lead: "neu" }), label: "Neuer Lead" }} />

      <div className="mt-5">
        <Suspense fallback={<div className="h-8" />}>
          <Toolbar />
        </Suspense>
      </div>

      <Suspense key={JSON.stringify(query)} fallback={<ListSkeleton rows={10} />}>
        <LeadList query={query} />
      </Suspense>

      {lead ? (
        <Suspense fallback={null}>
          <LeadWindow lead={lead} closeHref={listHref} returnTo={BASE} />
        </Suspense>
      ) : null}
    </>
  );
}

async function Toolbar() {
  const [{ industries, sources }, members] = await Promise.all([listFilterOptions(), getMembers()]);
  return <LeadToolbar industries={industries} sources={sources} members={members.map((m) => ({ value: m.id, label: m.name }))} />;
}

async function LeadList({ query }: { query: LeadQuery }) {
  const [{ rows, total }, counts] = await Promise.all([listLeads(query), countLeadViews()]);
  const today = todayIso();

  const hrefFor = Object.fromEntries(rows.map((r) => [r.id, leadListHref(BASE, query, { lead: r.id })]));
  const sortLinks = Object.fromEntries(
    LEAD_SORTS.map((sort): [LeadSort, SortLink] => {
      const active = query.sort === sort;
      const dir = active && query.dir === "asc" ? "desc" : "asc";
      return [sort, { href: leadListHref(BASE, { ...query, sort, dir, page: 1 }), active, dir: active ? query.dir : "asc" }];
    }),
  );
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(query.q || query.priority || query.stage || query.industry || query.source || query.owner);

  return (
    <>
      <FilterTabs
        label="Ansichten"
        current={query.view}
        items={LEAD_VIEWS.map((v) => ({
          value: v.value,
          label: v.label,
          count: counts[v.value],
          href: leadListHref(BASE, { ...query, view: v.value, page: 1 }),
        }))}
      />

      <div className="mt-4">
        {rows.length === 0 ? (
          <div className="rounded-xl bg-sheet px-6 py-16 text-center">
            <p className="font-medium">{filtered ? "Nichts gefunden." : "Hier ist gerade nichts."}</p>
            <p className="mt-1 text-[0.8125rem] text-muted">
              {filtered ? "Suche oder Filter anpassen." : "Andere Ansicht wählen oder einen Lead anlegen."}{" "}
              <Link href={leadListHref(BASE, { view: "alle" })} className="link">Alle anzeigen</Link>
            </p>
          </div>
        ) : (
          <LeadTable rows={rows} today={today} hrefFor={hrefFor} sortLinks={sortLinks} />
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
              <Link href={leadListHref(BASE, { ...query, page: query.page - 1 })} className="btn-quiet">Zurück</Link>
            ) : null}
            {query.page < pages ? (
              <Link href={leadListHref(BASE, { ...query, page: query.page + 1 })} className="btn-quiet">Weiter</Link>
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

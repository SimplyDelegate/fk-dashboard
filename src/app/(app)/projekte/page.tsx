import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DueDate } from "@/components/due-date";
import { FilterTabs } from "@/components/filter-tabs";
import { FocusMark } from "@/components/focus-mark";
import { ListSkeleton } from "@/components/list-skeleton";
import { PageHeader } from "@/components/page-header";
import { requireMember } from "@/lib/dal";
import { formatDate, todayIso } from "@/lib/dates";
import { PROJECT_STATUS_LABEL, projectTitle, type ProjectStatus } from "@/lib/labels";

export const metadata: Metadata = { title: "Projekte" };

const FILTERS = [
  { value: "offen", label: "Offen", statuses: ["planned", "active", "waiting"] },
  { value: "wartet", label: "Wartet auf Kunde", statuses: ["waiting"] },
  { value: "fertig", label: "Fertig", statuses: ["done"] },
] as const satisfies readonly { value: string; label: string; statuses: readonly ProjectStatus[] }[];

export default function ProjectsPage({ searchParams }: PageProps<"/projekte">) {
  return (
    <>
      <PageHeader title="Projekte" eyebrow="Laufende Arbeit" action={{ href: "/projekte/neu", label: "Neues Projekt" }} />
      <Suspense fallback={<ListSkeleton />}>
        <ProjectList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ProjectList({ searchParams }: { searchParams: PageProps<"/projekte">["searchParams"] }) {
  const { supabase } = await requireMember();
  const { filter: rawFilter } = await searchParams;
  const filter = FILTERS.find((f) => f.value === rawFilter) ?? FILTERS[0];
  const today = todayIso();

  const { data, error } = await supabase
    .from("projects")
    .select("id, name, status, deadline, next_step, next_step_due, is_focus, company:companies(id, name), owner:members(name)")
    .in("status", [...filter.statuses])
    .order("is_focus", { ascending: false })
    .order("next_step_due", { ascending: true, nullsFirst: false })
    .order("name");

  if (error) throw error;

  return (
    <>
      <FilterTabs
        label="Projekte filtern"
        current={filter.value}
        items={FILTERS.map((f) => ({ value: f.value, label: f.label, href: f.value === "offen" ? "/projekte" : `/projekte?filter=${f.value}` }))}
      />
      {data.length === 0 ? (
        <p className="mt-10 text-ink-soft">
          Keine Projekte in dieser Ansicht.{" "}
          <Link href="/projekte/neu" className="link">Projekt anlegen</Link>
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-ink text-xs tracking-[0.1em] text-muted uppercase">
                <th scope="col" className="py-3 pr-4 font-medium">Projekt</th>
                <th scope="col" className="py-3 pr-4 font-medium">Firma</th>
                <th scope="col" className="py-3 pr-4 font-medium">Status</th>
                <th scope="col" className="py-3 pr-4 font-medium">Nächster Schritt</th>
                <th scope="col" className="py-3 pr-4 font-medium">Fällig</th>
                <th scope="col" className="py-3 pr-4 font-medium">Deadline</th>
                <th scope="col" className="py-3 font-medium">Verantw.</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-sheet">
                  <td className="py-3.5 pr-4">
                    <Link href={`/projekte/${p.id}`} className="flex items-center gap-2 font-medium hover:underline">
                      {p.is_focus ? <FocusMark /> : null}
                      {projectTitle(p.name)}
                    </Link>
                  </td>
                  <td className="py-3.5 pr-4 text-sm">
                    {p.company ? <Link href={`/firmen/${p.company.id}`} className="text-ink-soft hover:underline">{p.company.name}</Link> : <span className="text-muted">–</span>}
                  </td>
                  <td className="py-3.5 pr-4 text-sm text-ink-soft">{PROJECT_STATUS_LABEL[p.status]}</td>
                  <td className="py-3.5 pr-4 text-sm text-ink-soft">{p.next_step ?? <span className="text-muted">–</span>}</td>
                  <td className="py-3.5 pr-4 text-sm"><DueDate due={p.next_step_due} today={today} /></td>
                  <td className="py-3.5 pr-4 text-sm tabular text-ink-soft">
                    {p.deadline ? <time dateTime={p.deadline}>{formatDate(p.deadline)}</time> : <span className="text-muted">–</span>}
                  </td>
                  <td className="py-3.5 text-sm text-ink-soft">{p.owner?.name ?? <span className="text-muted">–</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

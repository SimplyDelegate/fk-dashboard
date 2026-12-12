import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { DueDate } from "@/components/due-date";
import { FilterTabs } from "@/components/filter-tabs";
import { FocusMark } from "@/components/focus-mark";
import { ListSkeleton } from "@/components/list-skeleton";
import { PageHeader } from "@/components/page-header";
import { requireMember } from "@/lib/dal";
import { todayIso } from "@/lib/dates";
import { COMPANY_STATUS_LABEL, type CompanyStatus } from "@/lib/labels";

export const metadata: Metadata = { title: "Firmen" };

const FILTERS = [
  { value: "aktiv", label: "Leads & Kunden", statuses: ["lead", "customer"] },
  { value: "leads", label: "Leads", statuses: ["lead"] },
  { value: "kunden", label: "Kunden", statuses: ["customer"] },
  { value: "inaktiv", label: "Inaktiv", statuses: ["inactive"] },
] as const satisfies readonly { value: string; label: string; statuses: readonly CompanyStatus[] }[];

export default function CompaniesPage({ searchParams }: PageProps<"/firmen">) {
  return (
    <>
      <PageHeader title="Firmen" eyebrow="Leads und Kunden" action={{ href: "/firmen/neu", label: "Neue Firma" }} />
      <Suspense fallback={<ListSkeleton />}>
        <CompanyList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CompanyList({ searchParams }: { searchParams: PageProps<"/firmen">["searchParams"] }) {
  const { supabase } = await requireMember();
  const { filter: rawFilter } = await searchParams;
  const filter = FILTERS.find((f) => f.value === rawFilter) ?? FILTERS[0];
  const today = todayIso();

  const { data, error } = await supabase
    .from("companies")
    .select("id, name, status, next_step, next_step_due, is_focus, owner:members(name)")
    .in("status", [...filter.statuses])
    .order("is_focus", { ascending: false })
    .order("next_step_due", { ascending: true, nullsFirst: false })
    .order("name");

  if (error) throw error;

  return (
    <>
      <FilterTabs
        label="Firmen filtern"
        current={filter.value}
        items={FILTERS.map((f) => ({ value: f.value, label: f.label, href: f.value === "aktiv" ? "/firmen" : `/firmen?filter=${f.value}` }))}
      />
      {data.length === 0 ? (
        <p className="mt-10 text-ink-soft">
          Noch keine Einträge.{" "}
          <Link href="/firmen/neu" className="link">
            Erste Firma anlegen
          </Link>
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left">
            <thead>
              <tr className="border-b border-ink text-xs tracking-[0.1em] text-muted uppercase">
                <th scope="col" className="py-3 pr-4 font-medium">Name</th>
                <th scope="col" className="py-3 pr-4 font-medium">Status</th>
                <th scope="col" className="py-3 pr-4 font-medium">Nächster Schritt</th>
                <th scope="col" className="py-3 pr-4 font-medium">Fällig</th>
                <th scope="col" className="py-3 font-medium">Verantwortlich</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-sheet">
                  <td className="py-3.5 pr-4">
                    <Link href={`/firmen/${c.id}`} className="flex items-center gap-2 font-medium hover:underline">
                      {c.is_focus ? <FocusMark /> : null}
                      {c.name}
                    </Link>
                  </td>
                  <td className="py-3.5 pr-4 text-sm text-ink-soft">{COMPANY_STATUS_LABEL[c.status]}</td>
                  <td className="py-3.5 pr-4 text-sm text-ink-soft">{c.next_step ?? <span className="text-muted">–</span>}</td>
                  <td className="py-3.5 pr-4 text-sm"><DueDate due={c.next_step_due} today={today} /></td>
                  <td className="py-3.5 text-sm text-ink-soft">{c.owner?.name ?? <span className="text-muted">–</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteCompany } from "@/app/actions/companies";
import { LeadActions, LeadDetailView } from "@/components/crm/lead-detail";
import { DeleteButton } from "@/components/delete-button";
import { ChevronIcon } from "@/components/icons";
import { ListSkeleton } from "@/components/list-skeleton";
import { getMembers, requireMember } from "@/lib/dal";
import { formatDate, todayIso } from "@/lib/dates";
import { PROJECT_STATUS_LABEL, projectTitle } from "@/lib/labels";
import { getLead, listLeadGroups } from "@/lib/leads";
import { formatEuro } from "@/lib/money";

export const metadata: Metadata = { title: "Firma" };

const UUID = /^[0-9a-f-]{36}$/i;

export default function CompanyPage({ params }: PageProps<"/firmen/[id]">) {
  return (
    <Suspense fallback={<ListSkeleton rows={6} />}>
      <CompanyDetail params={params} />
    </Suspense>
  );
}

async function CompanyDetail({ params }: { params: PageProps<"/firmen/[id]">["params"] }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const { supabase } = await requireMember();
  const [lead, projects, payments, members, groups] = await Promise.all([
    getLead(id),
    supabase.from("projects").select("id, name, status").eq("company_id", id).order("created_at", { ascending: false }),
    supabase.from("payments").select("id, amount_cents, paid_on").eq("company_id", id).order("paid_on", { ascending: false }),
    getMembers(),
    listLeadGroups(),
  ]);
  if (!lead) notFound();

  const totalRevenue = (payments.data ?? []).reduce((sum, p) => sum + p.amount_cents, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/firmen" className="inline-flex items-center gap-0.5 text-[0.8125rem] text-accent hover:underline">
          <ChevronIcon direction="left" size={14} />
          Kunden
        </Link>
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-sheet p-2">
        <LeadActions lead={lead} />
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="-m-5 lg:-m-6">
          <LeadDetailView lead={lead} members={members} groups={groups} today={todayIso()} />
        </div>

        <aside className="space-y-6">
          <section aria-labelledby="projekte-title" className="space-y-1.5">
            <div className="flex items-baseline justify-between px-1">
              <h2 id="projekte-title" className="eyebrow">Projekte</h2>
              <Link href={`/projekte/neu?firma=${lead.id}`} className="link text-[0.8125rem]">Neues Projekt</Link>
            </div>
            <div className="group-box divide-y divide-line/80">
              {projects.data && projects.data.length > 0 ? (
                projects.data.map((p) => (
                  <Link key={p.id} href={`/projekte/${p.id}`} className="flex items-baseline justify-between gap-4 px-3 py-2.5 text-[0.875rem] hover:bg-well/60">
                    <span className="truncate">{projectTitle(p.name)}</span>
                    <span className="shrink-0 text-xs text-muted">{PROJECT_STATUS_LABEL[p.status]}</span>
                  </Link>
                ))
              ) : (
                <p className="px-3 py-3 text-[0.8125rem] text-muted">Noch keine Projekte.</p>
              )}
            </div>
          </section>

          <section aria-labelledby="umsatz-title" className="space-y-1.5">
            <div className="flex items-baseline justify-between px-1">
              <h2 id="umsatz-title" className="eyebrow">Umsatz</h2>
              <span className="text-[0.8125rem] text-ink-soft tabular">{formatEuro(totalRevenue)} gesamt</span>
            </div>
            <div className="group-box divide-y divide-line/80">
              {payments.data && payments.data.length > 0 ? (
                payments.data.slice(0, 8).map((p) => (
                  <p key={p.id} className="flex justify-between px-3 py-2 text-[0.875rem] tabular">
                    <span className="text-ink-soft">{formatDate(p.paid_on)}</span>
                    <span>{formatEuro(p.amount_cents, true)}</span>
                  </p>
                ))
              ) : (
                <p className="px-3 py-3 text-[0.8125rem] text-muted">Noch keine Zahlungen.</p>
              )}
            </div>
          </section>

          <div className="px-1 pt-2">
            <DeleteButton id={lead.id} action={deleteCompany} label="Firma löschen" />
          </div>
        </aside>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteCompany } from "@/app/actions/companies";
import { CompanyForm } from "@/components/company-form";
import { DeleteButton } from "@/components/delete-button";
import { ListSkeleton } from "@/components/list-skeleton";
import { getMembers, requireMember } from "@/lib/dal";
import { formatDate } from "@/lib/dates";
import { COMPANY_STATUS_LABEL, PROJECT_STATUS_LABEL, projectTitle } from "@/lib/labels";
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

  const { supabase, member } = await requireMember();
  const [company, projects, payments, members] = await Promise.all([
    supabase
      .from("companies")
      .select("id, name, status, contact_name, contact_email, owner_id, next_step, next_step_due, is_focus, note, drive_url, customer_since")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("projects").select("id, name, status").eq("company_id", id).order("created_at", { ascending: false }),
    supabase.from("payments").select("id, amount_cents, paid_on").eq("company_id", id).order("paid_on", { ascending: false }),
    getMembers(),
  ]);

  if (company.error) throw company.error;
  if (!company.data) notFound();

  const c = company.data;
  const totalRevenue = (payments.data ?? []).reduce((sum, p) => sum + p.amount_cents, 0);

  return (
    <div className="grid gap-14 lg:grid-cols-[2fr_1fr]">
      <div>
        <div className="border-b border-ink pb-4">
          <p className="eyebrow">
            <Link href="/firmen" className="hover:text-ink">Firmen</Link> / {COMPANY_STATUS_LABEL[c.status]}
            {c.customer_since ? ` seit ${formatDate(c.customer_since)}` : ""}
          </p>
        </div>
        <div className="mt-8">
          <CompanyForm company={c} members={members} defaultOwnerId={member.id} />
        </div>
        <div className="mt-14 border-t border-line pt-6">
          <DeleteButton id={c.id} action={deleteCompany} label="Firma löschen" />
        </div>
      </div>

      <aside className="space-y-12">
        <section aria-labelledby="projekte-title">
          <div className="flex items-baseline justify-between border-b border-ink pb-2">
            <h2 id="projekte-title" className="font-display text-2xl">Projekte</h2>
            <Link href={`/projekte/neu?firma=${c.id}`} className="link text-sm">Neues Projekt</Link>
          </div>
          {projects.data && projects.data.length > 0 ? (
            <ul className="divide-y divide-line">
              {projects.data.map((p) => (
                <li key={p.id} className="flex items-baseline justify-between gap-4 py-3">
                  <Link href={`/projekte/${p.id}`} className="hover:underline">{projectTitle(p.name)}</Link>
                  <span className="text-xs text-muted">{PROJECT_STATUS_LABEL[p.status]}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-sm text-ink-soft">Noch keine Projekte.</p>
          )}
        </section>

        <section aria-labelledby="umsatz-title">
          <div className="flex items-baseline justify-between border-b border-ink pb-2">
            <h2 id="umsatz-title" className="font-display text-2xl">Umsatz</h2>
            <span className="text-sm tabular text-ink-soft">{formatEuro(totalRevenue)} gesamt</span>
          </div>
          {payments.data && payments.data.length > 0 ? (
            <ul className="divide-y divide-line">
              {payments.data.slice(0, 8).map((p) => (
                <li key={p.id} className="flex justify-between py-2.5 text-sm tabular">
                  <span className="text-ink-soft">{formatDate(p.paid_on)}</span>
                  <span>{formatEuro(p.amount_cents, true)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-sm text-ink-soft">Noch keine Zahlungen.</p>
          )}
        </section>
      </aside>
    </div>
  );
}

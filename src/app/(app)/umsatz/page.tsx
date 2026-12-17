import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { deletePayment } from "@/app/actions/revenue";
import { GoalForm } from "@/components/goal-form";
import { ListSkeleton } from "@/components/list-skeleton";
import { PageHeader } from "@/components/page-header";
import { PaymentForm } from "@/components/payment-form";
import { getCompanyOptions, getProjectOptions, requireMember } from "@/lib/dal";
import { formatDate, isMonthKey, monthInfo, monthKeyOf, shiftMonth, todayIso } from "@/lib/dates";
import { formatEuro } from "@/lib/money";
import { projectTitle } from "@/lib/labels";

export const metadata: Metadata = { title: "Umsatz" };

export default function RevenuePage({ searchParams }: PageProps<"/umsatz">) {
  return (
    <>
      <PageHeader title="Umsatz" eyebrow="Zahlungseingänge" />
      <Suspense fallback={<ListSkeleton />}>
        <Revenue searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function Revenue({ searchParams }: { searchParams: PageProps<"/umsatz">["searchParams"] }) {
  const { supabase } = await requireMember();
  const { monat } = await searchParams;
  const today = todayIso();
  const currentKey = monthKeyOf(today);
  const monthKey = isMonthKey(monat) ? monat : currentKey;
  const month = monthInfo(monthKey, today);

  const [payments, settings, companies, projects] = await Promise.all([
    supabase
      .from("payments")
      .select("id, amount_cents, paid_on, note, company:companies(id, name), project:projects(name)")
      .gte("paid_on", month.start)
      .lte("paid_on", month.end)
      .order("paid_on", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("settings").select("monthly_revenue_goal_cents").eq("id", 1).single(),
    getCompanyOptions(),
    getProjectOptions(),
  ]);

  if (payments.error) throw payments.error;
  if (settings.error) throw settings.error;

  const total = payments.data.reduce((sum, p) => sum + p.amount_cents, 0);
  const goal = settings.data.monthly_revenue_goal_cents;
  const prevKey = shiftMonth(monthKey, -1);
  const nextKey = shiftMonth(monthKey, 1);

  return (
    <div className="mt-10 grid gap-14 lg:grid-cols-[3fr_2fr]">
      <section aria-labelledby="monat-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="monat-title" className="eyebrow">{month.label}</h2>
            <p className="mt-2 font-display text-5xl leading-none tabular">{formatEuro(total)}</p>
            {goal > 0 ? (
              <p className="mt-2 text-sm text-ink-soft tabular">
                {Math.round((total / goal) * 100)} % von {formatEuro(goal)} Ziel
              </p>
            ) : null}
          </div>
          <nav aria-label="Monat wechseln" className="flex gap-2 text-sm">
            <Link href={`/umsatz?monat=${prevKey}`} className="btn-quiet">
              <span aria-hidden="true">←</span> Vormonat
            </Link>
            {monthKey !== currentKey ? (
              <Link href={`/umsatz?monat=${nextKey}`} className="btn-quiet">
                Nächster <span aria-hidden="true">→</span>
              </Link>
            ) : null}
          </nav>
        </div>

        {payments.data.length === 0 ? (
          <p className="mt-8 border-t border-line pt-6 text-ink-soft">Keine Zahlungen in diesem Monat.</p>
        ) : (
          <ul className="mt-8 divide-y divide-line border-t border-line">
            {payments.data.map((p) => (
              <li key={p.id} className="grid grid-cols-[auto_1fr_auto_auto] items-baseline gap-x-4 py-3.5">
                <time dateTime={p.paid_on} className="text-sm text-muted tabular">{formatDate(p.paid_on)}</time>
                <span className="min-w-0">
                  {p.company ? <Link href={`/firmen/${p.company.id}`} className="font-medium hover:underline">{p.company.name}</Link> : null}
                  <span className="block truncate text-sm text-ink-soft">
                    {[p.project ? projectTitle(p.project.name) : null, p.note].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className="tabular">{formatEuro(p.amount_cents, true)}</span>
                <form action={deletePayment}>
                  <input type="hidden" name="id" value={p.id} />
                  <button type="submit" className="text-xs text-muted hover:text-signal" aria-label={`Zahlung vom ${formatDate(p.paid_on)} über ${formatEuro(p.amount_cents, true)} löschen`}>
                    Löschen
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside className="space-y-12">
        <section aria-labelledby="neu-title">
          <h2 id="neu-title" className="border-b border-line pb-2 font-display text-lg">Zahlung eintragen</h2>
          <div className="mt-6">
            {companies.length === 0 ? (
              <p className="text-sm text-ink-soft">
                Zahlungen gehören zu einer Firma. <Link href="/firmen/neu" className="link">Zuerst eine Firma anlegen</Link>
              </p>
            ) : (
              <PaymentForm companies={companies} projects={projects} today={today} />
            )}
          </div>
        </section>
        <section aria-labelledby="ziel-title">
          <h2 id="ziel-title" className="border-b border-line pb-2 font-display text-lg">Monatsziel</h2>
          <div className="mt-6">
            <GoalForm goalCents={goal} />
          </div>
        </section>
      </aside>
    </div>
  );
}

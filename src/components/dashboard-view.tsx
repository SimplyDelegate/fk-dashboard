import Link from "next/link";
import type { ReactNode } from "react";
import { DueDate } from "./due-date";
import { FocusMark } from "./focus-mark";
import { MonthTicks } from "./month-ticks";
import { formatLongDate } from "@/lib/dates";
import { formatEuro } from "@/lib/money";

export type WorkItem = {
  key: string;
  href: string;
  kind: "Firma" | "Projekt" | "Aufgabe";
  title: string;
  context: string | null;
  nextStep: string | null;
  due: string | null;
  owner: string | null;
  isFocus: boolean;
};

export type DashboardViewProps = {
  today: string;
  monthLabel: string;
  daysInMonth: number;
  dayOfMonth: number;
  revenue: number;
  goal: number;
  newCustomers: number;
  remaining: { days: number; workdays: number };
  focusItems: WorkItem[];
  dueItems: WorkItem[];
  /** Termine block, rendered directly under the header. */
  deadlines: ReactNode;
};

/** Pure presentation of the dashboard. Data loading lives in the page. */
export function DashboardView({
  today,
  monthLabel,
  daysInMonth,
  dayOfMonth,
  revenue,
  goal,
  newCustomers,
  remaining,
  focusItems,
  dueItems,
  deadlines,
}: DashboardViewProps) {
  const progress = goal > 0 ? Math.min(revenue / goal, 1) : 0;
  const monthName = monthLabel.split(" ")[0];

  return (
    <div className="space-y-16">
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-ink pb-4">
        <h1 className="font-display text-5xl leading-none tracking-tight">{monthLabel}</h1>
        <p className="text-ink-soft">{formatLongDate(today)}</p>
      </header>

      {deadlines}

      <section aria-labelledby="kpi-title">
        <h2 id="kpi-title" className="sr-only">Kennzahlen {monthLabel}</h2>
        <dl className="grid divide-line sm:grid-cols-3 sm:divide-x">
          <div className="flex flex-col py-4 sm:pr-8">
            <dt className="eyebrow">Umsatz {monthName}</dt>
            <dd className="mt-3 font-display text-6xl leading-none sm:text-7xl tabular">{formatEuro(revenue)}</dd>
            <dd className="mt-4">
              {goal > 0 ? (
                <>
                  <div className="h-1 w-full bg-line" aria-hidden="true">
                    <div className="h-1 bg-ink" style={{ width: `${progress * 100}%` }} />
                  </div>
                  <p className="mt-2 text-sm text-ink-soft tabular">
                    {Math.round((revenue / goal) * 100)} % von {formatEuro(goal)} Ziel
                  </p>
                </>
              ) : (
                <Link href="/umsatz" className="link text-sm text-ink-soft">
                  Monatsziel festlegen
                </Link>
              )}
            </dd>
          </div>
          <div className="flex flex-col border-t border-line py-4 sm:border-t-0 sm:px-8">
            <dt className="eyebrow">Neue Kunden</dt>
            <dd className="mt-3 font-display text-6xl leading-none sm:text-7xl tabular">{newCustomers}</dd>
            <dd className="mt-4 text-sm text-ink-soft">im {monthName}</dd>
          </div>
          <div className="flex flex-col border-t border-line py-4 sm:border-t-0 sm:pl-8">
            <dt className="eyebrow">Bis Monatsende</dt>
            <dd className="mt-3 font-display text-6xl leading-none sm:text-7xl tabular">
              {remaining.days}
              <span className="ml-2 font-sans text-base text-ink-soft">{remaining.days === 1 ? "Tag" : "Tage"}</span>
            </dd>
            <dd className="mt-4 text-sm text-ink-soft tabular">
              {remaining.workdays} {remaining.workdays === 1 ? "Werktag" : "Werktage"} inkl. heute
            </dd>
          </div>
        </dl>
        <div className="mt-8">
          <MonthTicks daysInMonth={daysInMonth} today={dayOfMonth} />
        </div>
      </section>

      <div className="grid gap-14 lg:grid-cols-[3fr_2fr]">
        <WorkList
          id="fokus"
          title="Fokus"
          subtitle="Maximal drei pro Person"
          items={focusItems}
          today={today}
          empty="Nichts im Fokus. Markiere in einer Firma oder einem Projekt, was gerade zählt."
        />
        <WorkList
          id="faellig"
          title="Fällig"
          subtitle="Überfällig und nächste 7 Tage"
          items={dueItems}
          today={today}
          empty="Nichts fällig in den nächsten sieben Tagen."
        />
      </div>
    </div>
  );
}

function WorkList({
  id,
  title,
  subtitle,
  items,
  today,
  empty,
}: {
  id: string;
  title: string;
  subtitle: string;
  items: WorkItem[];
  today: string;
  empty: string;
}) {
  return (
    <section aria-labelledby={`${id}-title`}>
      <div className="flex items-baseline justify-between border-b border-ink pb-2">
        <h2 id={`${id}-title`} className="font-display text-3xl">
          {title}
        </h2>
        <p className="text-sm text-muted">{subtitle}</p>
      </div>
      {items.length === 0 ? (
        <p className="py-6 text-ink-soft">{empty}</p>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((item) => (
            <li key={item.key}>
              <Link
                href={item.href}
                className="group grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-4 transition-colors hover:bg-sheet focus-visible:bg-sheet"
              >
                <span className="flex items-center gap-2 font-medium group-hover:underline">
                  {item.isFocus ? <FocusMark /> : null}
                  {item.title}
                </span>
                <span className="text-right text-sm">
                  <DueDate due={item.due} today={today} />
                </span>
                <span className="text-sm text-ink-soft">
                  {item.nextStep ?? (item.kind === "Aufgabe" ? null : <span className="text-muted">Kein nächster Schritt</span>)}
                </span>
                <span className="text-right text-xs text-muted">
                  {[item.kind, item.context, item.owner].filter(Boolean).join(" · ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}


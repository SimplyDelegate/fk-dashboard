import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { dayOf, formatDayHeading, formatTime } from "@/lib/dates";
import type { CallLogEntry, CallTarget } from "@/lib/leads";
import { OutcomeBadge } from "./activity-timeline";
import { CallCard } from "./call-card";

/** Two columns: who to call, and who was called in the last two weeks. */
export function CallBoardView({
  toCall,
  called,
  today,
  base,
  title,
}: {
  title: string;
  toCall: CallTarget[];
  called: CallLogEntry[];
  today: string;
  base: string;
}) {

  const due = toCall.filter((t) => t.next_step_due !== null && t.next_step_due <= today);
  const later = toCall.filter((t) => t.next_step_due !== null && t.next_step_due > today);
  const undated = toCall.filter((t) => t.next_step_due === null);

  const todaysCalls = called.filter((c) => dayOf(c.occurred_at) === today);
  const reachedToday = todaysCalls.filter((c) => c.call_outcome === "reached" || c.call_outcome === "callback").length;

  return (
    <>
      <PageHeader
        title={title}
        eyebrow={`Heute ${todaysCalls.length} ${todaysCalls.length === 1 ? "Anruf" : "Anrufe"}, ${reachedToday} erreicht`}
        action={{ href: `${base}?lead=neu`, label: "Neuer Lead" }}
      >
        <Link href="/firmen?ansicht=ohne-schritt" className="btn-quiet">Leads auswählen</Link>
      </PageHeader>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <section aria-labelledby="anrufen-title">
          <ColumnHeading id="anrufen-title" title="Anrufen" count={toCall.length} />
          {toCall.length === 0 ? (
            <div className="rounded-xl bg-sheet px-6 py-12 text-center">
              <p className="font-medium">Die Anrufliste ist leer.</p>
              <p className="mt-1 text-[0.8125rem] text-muted">
                In der <Link href="/firmen" className="link">Kundenliste</Link> Leads markieren und „Auf die Anrufliste“ wählen.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <Group title="Fällig" targets={due} today={today} base={base} />
              <Group title="Demnächst" targets={later} today={today} base={base} />
              <Group title="Ohne Datum" targets={undated} today={today} base={base} />
            </div>
          )}
        </section>

        <section aria-labelledby="angerufen-title">
          <ColumnHeading id="angerufen-title" title="Angerufen" count={called.length} hint="letzte 14 Tage" />
          <CalledList entries={called} today={today} base={base} />
        </section>
      </div>
    </>
  );
}

function ColumnHeading({ id, title, count, hint }: { id: string; title: string; count: number; hint?: string }) {
  return (
    <div className="mb-3 flex items-baseline gap-2 px-1">
      <h2 id={id} className="font-display text-lg">{title}</h2>
      <span className="text-[0.8125rem] text-muted tabular">
        {count}
        {hint ? ` · ${hint}` : ""}
      </span>
    </div>
  );
}

function Group({ title, targets, today, base }: { title: string; targets: CallTarget[]; today: string; base: string }) {
  if (targets.length === 0) return null;
  return (
    <div className="space-y-2">
      <h3 className="eyebrow px-1">
        {title} <span className="font-normal tabular">· {targets.length}</span>
      </h3>
      <div className="grid gap-2.5">
        {targets.map((t) => (
          <CallCard key={t.id} target={t} href={`${base}?lead=${t.id}`} today={today} />
        ))}
      </div>
    </div>
  );
}

function CalledList({ entries, today, base }: { entries: CallLogEntry[]; today: string; base: string }) {
  if (entries.length === 0) {
    return <p className="rounded-xl bg-sheet px-6 py-12 text-center text-[0.8125rem] text-muted">Noch keine Anrufe eingetragen.</p>;
  }

  const groups: { day: string; items: CallLogEntry[] }[] = [];
  for (const entry of entries) {
    const day = dayOf(entry.occurred_at);
    const last = groups.at(-1);
    if (last && last.day === day) last.items.push(entry);
    else groups.push({ day, items: [entry] });
  }

  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <div key={group.day} className="space-y-1.5">
          <h3 className="eyebrow px-1">{formatDayHeading(group.day, today)}</h3>
          <ul className="group-box divide-y divide-line/80">
            {group.items.map((entry) => (
              <li key={entry.id} className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  {entry.company ? (
                    <Link href={`${base}?lead=${entry.company.id}`} scroll={false} className="min-w-0 flex-1 truncate text-[0.875rem] font-medium hover:text-accent">
                      {entry.company.name}
                    </Link>
                  ) : (
                    <span className="flex-1 text-muted">Gelöschte Firma</span>
                  )}
                  {entry.call_outcome ? <OutcomeBadge outcome={entry.call_outcome} /> : null}
                </div>
                <p className="mt-0.5 text-xs text-muted tabular">
                  {formatTime(entry.occurred_at)}
                  {entry.author ? ` · ${entry.author.name}` : ""}
                </p>
                {entry.body ? <p className="mt-1 text-[0.8125rem] text-ink-soft">{entry.body}</p> : null}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

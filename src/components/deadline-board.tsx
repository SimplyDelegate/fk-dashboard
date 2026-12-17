import type { Deadline, Member } from "@/lib/dal";
import { DeadlineComposer } from "./deadline-composer";
import { DeadlineItem } from "./deadline-item";

/** How many upcoming Termine are shown before the rest folds away. */
const VISIBLE = 5;

export function DeadlineBoard({
  deadlines,
  today,
  members,
}: {
  deadlines: Deadline[];
  today: string;
  members: Member[];
}) {
  const visible = deadlines.slice(0, VISIBLE);
  const rest = deadlines.slice(VISIBLE);
  const overdue = deadlines.filter((d) => d.due_on < today).length;

  return (
    <section aria-labelledby="termine-title">
      <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2">
        <h2 id="termine-title" className="font-display text-xl">Termine</h2>
        <p className="text-sm text-muted tabular">
          {overdue > 0 ? <span className="font-medium text-signal">{overdue} überfällig</span> : null}
          {overdue > 0 ? <span className="hidden sm:inline"> · </span> : null}
          <span className="hidden sm:inline">Was wir einhalten müssen</span>
        </p>
      </div>

      {deadlines.length === 0 ? (
        <p className="py-6 text-ink-soft">Keine offenen Termine. Unten eintragen, was ansteht.</p>
      ) : (
        <ul className="divide-y divide-line">
          {visible.map((d) => (
            <DeadlineItem key={d.id} deadline={d} today={today} members={members} />
          ))}
        </ul>
      )}

      {rest.length > 0 ? (
        <details className="group/more border-t border-line">
          <summary className="cursor-pointer list-none py-3 text-sm text-ink-soft hover:text-ink">
            <span className="group-open/more:hidden">
              {rest.length} {rest.length === 1 ? "weiterer Termin" : "weitere Termine"} anzeigen
            </span>
            <span className="hidden group-open/more:inline">Weniger anzeigen</span>
          </summary>
          <ul className="divide-y divide-line border-t border-line">
            {rest.map((d) => (
              <DeadlineItem key={d.id} deadline={d} today={today} members={members} />
            ))}
          </ul>
        </details>
      ) : null}

      <div className="border-t border-line pt-3">
        <DeadlineComposer members={members} />
      </div>
    </section>
  );
}

import { deleteActivity } from "@/app/actions/leads";
import { ACTIVITY_KIND_LABEL, CALL_OUTCOME_LABEL, LEAD_STAGE_LABEL, parseStageChange, type CallOutcome } from "@/lib/crm";
import { dayOf, formatDayHeading, formatTime } from "@/lib/dates";
import type { Activity } from "@/lib/leads";
import { KindIcon } from "./badges";

const OUTCOME_TINT: Record<CallOutcome, string> = {
  reached: "bg-ok-soft text-ok",
  no_answer: "bg-well text-ink-soft",
  callback: "bg-accent-soft text-accent",
  not_interested: "bg-signal-soft text-signal",
};

export function OutcomeBadge({ outcome }: { outcome: CallOutcome }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap ${OUTCOME_TINT[outcome]}`}>
      {CALL_OUTCOME_LABEL[outcome]}
    </span>
  );
}

/** The company's history, newest first, grouped by day. */
export function ActivityTimeline({ activities, today }: { activities: Activity[]; today: string }) {
  if (activities.length === 0) {
    return <p className="px-1 py-6 text-center text-[0.8125rem] text-muted">Noch kein Eintrag. Der erste Anruf oder die erste Notiz erscheint hier.</p>;
  }

  const groups: { day: string; items: Activity[] }[] = [];
  for (const activity of activities) {
    const day = dayOf(activity.occurred_at);
    const last = groups.at(-1);
    if (last && last.day === day) last.items.push(activity);
    else groups.push({ day, items: [activity] });
  }

  return (
    <ol className="space-y-5">
      {groups.map((group) => (
        <li key={group.day}>
          <h4 className="eyebrow mb-2 px-1">{formatDayHeading(group.day, today)}</h4>
          <ol className="relative space-y-1 before:absolute before:top-2 before:bottom-2 before:left-[1.0625rem] before:w-px before:bg-line">
            {group.items.map((activity) => (
              <TimelineItem key={activity.id} activity={activity} />
            ))}
          </ol>
        </li>
      ))}
    </ol>
  );
}

function TimelineItem({ activity }: { activity: Activity }) {
  const stage = activity.kind === "stage_change" ? parseStageChange(activity.body) : null;
  const iconTint =
    activity.kind === "call"
      ? "bg-accent text-on-accent"
      : activity.kind === "stage_change"
        ? "bg-well text-muted"
        : "bg-paper text-ink-soft shadow-control";

  return (
    <li className="group relative flex gap-3 rounded-lg px-1 py-1.5 hover:bg-sheet/70">
      <span className={`relative z-[1] mt-0.5 grid size-[1.375rem] shrink-0 place-items-center rounded-full ${iconTint}`}>
        <KindIcon kind={activity.kind} size={12} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem]">
          {stage ? (
            <span className="text-ink-soft">
              Stufe {LEAD_STAGE_LABEL[stage.from]} → <span className="font-medium text-ink">{LEAD_STAGE_LABEL[stage.to]}</span>
            </span>
          ) : (
            <span className="font-medium">{ACTIVITY_KIND_LABEL[activity.kind]}</span>
          )}
          {activity.call_outcome ? <OutcomeBadge outcome={activity.call_outcome} /> : null}
          <span className="text-xs text-muted tabular">
            {formatTime(activity.occurred_at)}
            {activity.author ? ` · ${activity.author.name}` : ""}
          </span>
        </p>
        {activity.body && !stage ? <p className="mt-0.5 text-[0.875rem] whitespace-pre-line text-ink-soft">{activity.body}</p> : null}
      </div>
      {activity.kind !== "stage_change" ? (
        <form action={deleteActivity} className="opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <input type="hidden" name="id" value={activity.id} />
          <button type="submit" className="text-xs text-muted hover:text-signal">
            Löschen
          </button>
        </form>
      ) : null}
    </li>
  );
}

"use client";

import { useActionState, useState, useTransition } from "react";
import { completeDeadline, deleteDeadline, updateDeadline } from "@/app/actions/deadlines";
import { initialActionState } from "@/lib/action-state";
import type { Deadline, Member } from "@/lib/dal";
import { daysBetween, formatWeekdayDate } from "@/lib/dates";
import { FormError } from "./form-error";
import { SubmitButton } from "./submit-button";

export function DeadlineItem({ deadline, today, members }: { deadline: Deadline; today: string; members: Member[] }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completing, startComplete] = useTransition();

  if (editing) {
    return <DeadlineEditor deadline={deadline} members={members} onClose={() => setEditing(false)} />;
  }

  const days = daysBetween(today, deadline.due_on);
  const time = deadline.due_time?.slice(0, 5) ?? null;
  const meta = [formatWeekdayDate(deadline.due_on, today), time ? `${time} Uhr` : null, deadline.owner?.name ?? "Beide"]
    .filter(Boolean)
    .join(" · ");

  function complete() {
    setError(null);
    startComplete(async () => {
      const result = await completeDeadline(deadline.id);
      if (result.error) setError(result.error);
    });
  }

  return (
    <li className="group grid grid-cols-[4.5rem_1fr] items-start gap-x-4 gap-y-2 py-3.5 sm:grid-cols-[7rem_1fr_auto] sm:items-center">
      <Countdown days={days} />
      <div className="min-w-0">
        <p className={`break-words font-medium ${completing ? "text-muted line-through" : ""}`}>{deadline.title}</p>
        <p className="mt-0.5 text-sm text-ink-soft">
          <time dateTime={time ? `${deadline.due_on}T${time}` : deadline.due_on} className="tabular">
            {meta}
          </time>
        </p>
        {error ? <FormError message={error} /> : null}
      </div>
      <div className="col-start-2 flex items-center gap-3 text-sm sm:col-start-auto">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-xs text-muted hover:text-ink sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          Bearbeiten<span className="sr-only">: {deadline.title}</span>
        </button>
        <button
          type="button"
          onClick={complete}
          disabled={completing}
          className="rounded-full bg-paper px-2.5 py-1 text-xs shadow-control transition-colors hover:bg-sheet disabled:opacity-50"
        >
          {completing ? "…" : "Erledigt"}
          <span className="sr-only">: {deadline.title}</span>
        </button>
      </div>
    </li>
  );
}

/** Days left as the dominant figure; overdue entries use the signal colour. */
function Countdown({ days }: { days: number }) {
  if (days === 0 || days === 1) {
    return (
      <p className="font-display text-xl leading-tight">
        {days === 0 ? "Heute" : "Morgen"}
      </p>
    );
  }
  const overdue = days < 0;
  const count = Math.abs(days);
  return (
    <p className={`flex flex-col gap-1 leading-none sm:flex-row sm:items-baseline sm:gap-1.5 ${overdue ? "text-signal" : days > 30 ? "text-ink-soft" : ""}`}>
      <span className="font-display text-xl tabular">{count}</span>
      <span className="text-xs">
        {overdue ? (count === 1 ? "Tag drüber" : "Tage drüber") : "Tage"}
      </span>
    </p>
  );
}

function DeadlineEditor({
  deadline,
  members,
  onClose,
}: {
  deadline: Deadline;
  members: Member[];
  onClose: () => void;
}) {
  const [state, formAction] = useActionState(async (prev: typeof initialActionState, formData: FormData) => {
    const result = await updateDeadline(prev, formData);
    if (!result.error) onClose();
    return result;
  }, initialActionState);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  const ids = `deadline-${deadline.id}`;

  return (
    <li className="py-4">
      <form action={formAction} className="grid gap-x-6 gap-y-4 bg-sheet p-4 sm:grid-cols-3">
        <input type="hidden" name="id" value={deadline.id} />
        <div className="field sm:col-span-3">
          <label htmlFor={`${ids}-title`} className="eyebrow">Termin</label>
          <input id={`${ids}-title`} name="title" required defaultValue={deadline.title} className="input" autoFocus />
        </div>
        <div className="field">
          <label htmlFor={`${ids}-date`} className="eyebrow">Datum</label>
          <input
            id={`${ids}-date`}
            name="due_on"
            type="date"
            required
            defaultValue={deadline.due_on}
            className="input tabular text-sm"
          />
        </div>
        <div className="field">
          <label htmlFor={`${ids}-time`} className="eyebrow">Uhrzeit</label>
          <input
            id={`${ids}-time`}
            name="due_time"
            type="time"
            defaultValue={deadline.due_time?.slice(0, 5) ?? ""}
            className="input tabular text-sm"
          />
        </div>
        <div className="field">
          <label htmlFor={`${ids}-owner`} className="eyebrow">Wer</label>
          <select id={`${ids}-owner`} name="owner_id" defaultValue={deadline.owner_id ?? ""} className="input text-sm">
            <option value="">Beide</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
          <SubmitButton>Speichern</SubmitButton>
          <button type="button" className="btn-quiet" onClick={onClose}>Abbrechen</button>
          <button
            type="button"
            className="btn-danger ml-auto"
            disabled={deleting}
            onClick={() =>
              startDelete(async () => {
                const result = await deleteDeadline(deadline.id);
                if (result.error) setDeleteError(result.error);
              })
            }
          >
            {deleting ? "Löscht …" : "Löschen"}
          </button>
        </div>
        <div className="sm:col-span-3">
          <FormError message={state.error ?? deleteError} />
        </div>
      </form>
    </li>
  );
}

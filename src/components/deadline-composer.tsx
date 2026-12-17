"use client";

import { useActionState, useState } from "react";
import { addDeadline } from "@/app/actions/deadlines";
import { initialActionState } from "@/lib/action-state";
import type { Member } from "@/lib/dal";
import { FormError } from "./form-error";
import { SubmitButton } from "./submit-button";

/** One-line entry for a new Termin. Date is required, everything else optional. */
/** Owner defaults to "Beide": most Termine concern the whole company. */
export function DeadlineComposer({ members }: { members: Member[] }) {
  const [state, formAction] = useActionState(addDeadline, initialActionState);
  const [ownerId, setOwnerId] = useState("");

  return (
    <form action={formAction} className="mt-2" aria-label="Neuen Termin eintragen">
      <div className="flex flex-col gap-x-5 gap-y-3 lg:flex-row lg:items-end">
        <div className="field flex-1">
          <label htmlFor="deadline-title" className="sr-only">Termin</label>
          <input
            id="deadline-title"
            name="title"
            required
            autoComplete="off"
            className="input"
            placeholder="Neuer Termin, z. B. Angebot an Müller GmbH …"
          />
        </div>
        <div className="grid grid-cols-2 gap-x-5 gap-y-3 sm:flex sm:items-end">
          <div className="field sm:w-36">
            <label htmlFor="deadline-date" className="eyebrow">Datum</label>
            <input id="deadline-date" name="due_on" type="date" required className="input tabular text-sm" />
          </div>
          <div className="field sm:w-24">
            <label htmlFor="deadline-time" className="eyebrow">Uhrzeit</label>
            <input id="deadline-time" name="due_time" type="time" className="input tabular text-sm" />
          </div>
          <div className="field sm:w-32">
            <label htmlFor="deadline-owner" className="eyebrow">Wer</label>
            <select
              id="deadline-owner"
              name="owner_id"
              className="input text-sm"
              value={ownerId}
              onChange={(e) => setOwnerId(e.target.value)}
            >
              <option value="">Beide</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div className="self-end">
            <SubmitButton className="btn-quiet w-full sm:w-auto" pendingLabel="…">Eintragen</SubmitButton>
          </div>
        </div>
      </div>
      <FormError message={state.error} />
    </form>
  );
}

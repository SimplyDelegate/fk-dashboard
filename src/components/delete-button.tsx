"use client";

import { useActionState, useState } from "react";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { FormError } from "./form-error";
import { SubmitButton } from "./submit-button";

/** Two-step delete without a browser dialog: first click arms, second confirms. */
export function DeleteButton({
  id,
  action,
  label,
}: {
  id: string;
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  label: string;
}) {
  const [armed, setArmed] = useState(false);
  const [state, formAction] = useActionState(action, initialActionState);

  if (!armed) {
    return (
      <button type="button" className="btn-danger px-0" onClick={() => setArmed(true)}>
        {label}
      </button>
    );
  }

  return (
    <form action={formAction} className="flex flex-col items-start gap-2">
      <input type="hidden" name="id" value={id} />
      <div className="flex items-center gap-3">
        <SubmitButton className="btn bg-signal text-sheet hover:bg-signal/85" pendingLabel="Löscht …">
          Wirklich löschen
        </SubmitButton>
        <button type="button" className="btn-quiet" onClick={() => setArmed(false)}>
          Abbrechen
        </button>
      </div>
      <FormError message={state.error} />
    </form>
  );
}

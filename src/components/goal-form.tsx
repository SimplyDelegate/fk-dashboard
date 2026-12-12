"use client";

import { useActionState } from "react";
import { saveRevenueGoal } from "@/app/actions/revenue";
import { initialActionState } from "@/lib/action-state";
import { centsToInput } from "@/lib/money";
import { FormError } from "./form-error";
import { SubmitButton } from "./submit-button";

export function GoalForm({ goalCents }: { goalCents: number }) {
  const [state, formAction] = useActionState(saveRevenueGoal, initialActionState);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <div className="flex items-end gap-4">
        <div className="field flex-1">
          <label htmlFor="goal" className="label">Umsatzziel pro Monat in €</label>
          <input id="goal" name="goal" inputMode="decimal" className="input tabular" defaultValue={centsToInput(goalCents)} />
        </div>
        <SubmitButton className="btn-quiet">Speichern</SubmitButton>
      </div>
      <FormError message={state.error} />
    </form>
  );
}

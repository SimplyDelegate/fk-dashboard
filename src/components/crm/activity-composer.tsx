"use client";

import { useActionState, useState } from "react";
import { logActivity, logCall } from "@/app/actions/leads";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { initialActionState } from "@/lib/action-state";
import { ACTIVITY_KIND_LABEL, CALL_OUTCOMES, CALL_OUTCOME_LABEL, LOGGABLE_KINDS, type CallOutcome } from "@/lib/crm";
import { KindIcon } from "./badges";

type Mode = "call" | (typeof LOGGABLE_KINDS)[number];

const MODES: Mode[] = ["note", "call", "email", "meeting", "letter"];

/** Quick entry above the history: a note, a call with its outcome, a mail … */
export function ActivityComposer({ companyId, today }: { companyId: string; today: string }) {
  const [mode, setMode] = useState<Mode>("note");
  const [outcome, setOutcome] = useState<CallOutcome | null>(null);
  const [activityState, activityAction] = useActionState(logActivity, initialActionState);
  const [callState, callAction] = useActionState(logCall, initialActionState);

  const isCall = mode === "call";
  const error = isCall ? callState.error : activityState.error;

  return (
    <div className="rounded-xl bg-paper p-3 shadow-panel">
      <div role="tablist" aria-label="Eintrag" className="inline-flex flex-wrap gap-0.5 rounded-full bg-well p-0.5">
        {MODES.map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.8125rem] transition-colors ${
              mode === m ? "bg-paper font-medium text-ink shadow-control" : "text-ink-soft hover:text-ink"
            }`}
          >
            <KindIcon kind={m} size={13} />
            {ACTIVITY_KIND_LABEL[m]}
          </button>
        ))}
      </div>

      <form
        key={mode}
        action={(formData) => {
          if (isCall) {
            callAction(formData);
            setOutcome(null);
          } else {
            activityAction(formData);
          }
        }}
        className="mt-3 space-y-2.5"
      >
        <input type="hidden" name="company_id" value={companyId} />
        {isCall ? (
          <fieldset>
            <legend className="sr-only">Ergebnis</legend>
            <div className="flex flex-wrap gap-1.5">
              {CALL_OUTCOMES.map((o) => (
                <label
                  key={o}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[0.8125rem] transition-colors has-[:focus-visible]:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_45%,transparent)] ${
                    outcome === o ? "bg-accent text-on-accent" : "bg-paper text-ink shadow-control hover:bg-sheet"
                  }`}
                >
                  <input type="radio" name="outcome" value={o} checked={outcome === o} onChange={() => setOutcome(o)} className="sr-only" />
                  {CALL_OUTCOME_LABEL[o]}
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <input type="hidden" name="kind" value={mode} />
        )}

        {isCall && outcome === "callback" ? (
          <label className="flex items-center gap-2 text-[0.8125rem] text-ink-soft">
            Rückruf am
            <input type="date" name="callback_on" min={today} required className="input w-auto py-1 tabular" />
          </label>
        ) : null}

        <textarea
          name="body"
          rows={2}
          aria-label="Text"
          required={!isCall}
          placeholder={isCall ? "Kurz notieren, was besprochen wurde (optional)" : "Was ist passiert?"}
          className="input resize-y"
        />
        <div className="flex items-center justify-end gap-3">
          <FormError message={error} />
          <SubmitButton pendingLabel="Trägt ein …">Eintragen</SubmitButton>
        </div>
      </form>
    </div>
  );
}

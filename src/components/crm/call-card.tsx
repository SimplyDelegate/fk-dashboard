"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { logCall } from "@/app/actions/leads";
import { DueDate } from "@/components/due-date";
import { FormError } from "@/components/form-error";
import { PhoneIcon } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";
import { initialActionState } from "@/lib/action-state";
import { CALL_OUTCOMES, CALL_OUTCOME_LABEL, MAX_CALL_ATTEMPTS, telHref, type CallOutcome } from "@/lib/crm";
import type { CallTarget } from "@/lib/leads";
import { PriorityBadge } from "./badges";

const SHORT_LABEL: Record<CallOutcome, string> = {
  reached: "Erreicht",
  no_answer: "Nicht erreicht",
  callback: "Rückruf",
  not_interested: "Kein Interesse",
};

/** One company on the call list: dial, then log the outcome in two clicks. */
export function CallCard({ target, href, today }: { target: CallTarget; href: string; today: string }) {
  const [outcome, setOutcome] = useState<CallOutcome | null>(null);
  const [state, formAction] = useActionState(logCall, initialActionState);
  const phone = target.contact?.phone ?? target.phone;
  const manyTries = target.call_attempts >= MAX_CALL_ATTEMPTS;

  return (
    <article className="rounded-xl bg-paper p-3.5 shadow-panel">
      <div className="flex items-start gap-3">
        <PriorityBadge priority={target.priority} />
        <div className="min-w-0 flex-1">
          <Link href={href} scroll={false} className="block truncate text-[0.9375rem] font-semibold hover:text-accent">
            {target.name}
          </Link>
          <p className="truncate text-[0.8125rem] text-ink-soft">
            {target.contact?.name ?? "Kein Ansprechpartner"}
            {target.contact?.role ? <span className="text-muted"> · {target.contact.role}</span> : null}
          </p>
        </div>
        <div className="shrink-0 text-right text-[0.8125rem]">
          <DueDate due={target.next_step_due} today={today} />
          {target.call_attempts > 0 ? (
            <p className={`text-xs ${manyTries ? "font-medium text-warn" : "text-muted"}`}>
              {target.call_attempts}× nicht erreicht
            </p>
          ) : null}
        </div>
      </div>

      <form action={formAction} className="mt-3">
        <input type="hidden" name="company_id" value={target.id} />
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
          <div className="flex min-w-0 items-center gap-2">
            {phone ? (
              <a href={telHref(phone)} className="btn-primary">
                <PhoneIcon size={14} />
                <span className="tabular">{phone}</span>
              </a>
            ) : (
              <Link href={href} scroll={false} className="btn bg-warn-soft text-warn hover:bg-warn-soft/70">
                Nummer fehlt, ergänzen
              </Link>
            )}
            {target.next_step && !/^\d+\. Anrufversuch$/.test(target.next_step) ? (
              <span className="truncate text-[0.8125rem] text-ink-soft">{target.next_step}</span>
            ) : null}
          </div>
          <fieldset>
            <legend className="sr-only">Ergebnis des Anrufs bei {target.name}</legend>
            <div className="flex flex-wrap gap-1">
              {CALL_OUTCOMES.map((o) => (
                <label
                  key={o}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-[0.8125rem] transition-colors has-[:focus-visible]:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_45%,transparent)] ${
                    outcome === o ? "bg-ink text-paper" : "bg-well text-ink-soft hover:text-ink"
                  }`}
                >
                  <input type="radio" name="outcome" value={o} checked={outcome === o} onChange={() => setOutcome(o)} className="sr-only" />
                  {SHORT_LABEL[o]}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        {outcome ? (
          <div className="mt-3 space-y-2 border-t border-line pt-3">
            {outcome === "callback" ? (
              <label className="flex items-center gap-2 text-[0.8125rem] text-ink-soft">
                Rückruf am
                <input type="date" name="callback_on" min={today} required className="input w-auto py-1 tabular" />
              </label>
            ) : null}
            <div className="flex gap-2">
              <input name="body" aria-label="Notiz zum Anruf" placeholder={`${CALL_OUTCOME_LABEL[outcome]}: Notiz (optional)`} className="input py-1" />
              <SubmitButton pendingLabel="…">Eintragen</SubmitButton>
            </div>
            <FormError message={state.error} />
          </div>
        ) : null}
      </form>
    </article>
  );
}

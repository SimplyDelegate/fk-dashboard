"use client";

import { useActionState } from "react";
import { createLead } from "@/app/actions/leads";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { initialActionState } from "@/lib/action-state";
import { NEXT_STEP_KIND_LABEL, PRIORITIES, type LeadGroup, type NextStepKind } from "@/lib/crm";
import type { Member } from "@/lib/dal";
import { InspectorGroup, InspectorRow, rowInput } from "./inspector";

/** Short form: what you need to call someone. Everything else later in the window. */
export function NewLeadForm({
  members,
  groups,
  defaultOwnerId,
  returnTo,
}: {
  members: Member[];
  groups: LeadGroup[];
  defaultOwnerId: string;
  returnTo: string;
}) {
  // Created from a group's page, the lead lands in that group.
  const group = groups.find((g) => returnTo === `/leads/${g.slug}`) ?? null;
  const [state, formAction] = useActionState(createLead, initialActionState);
  const kinds = Object.keys(NEXT_STEP_KIND_LABEL) as NextStepKind[];

  return (
    <form action={formAction} className="mx-auto max-w-xl space-y-5 p-5 lg:p-8">
      <input type="hidden" name="return_to" value={returnTo} />
      <div className="px-1">
        <label htmlFor="new-name" className="sr-only">Name der Firma</label>
        <input
          id="new-name"
          name="name"
          required
          autoFocus
          autoComplete="organization"
          placeholder="Name der Firma"
          className="w-full bg-transparent font-display text-[1.625rem] leading-tight placeholder:text-muted/60 focus:outline-none"
        />
      </div>

      <InspectorGroup title="Ansprechpartner">
        <InspectorRow label="Name" htmlFor="new-contact">
          <div className="flex gap-1.5">
            <select name="salutation" aria-label="Anrede" defaultValue="" className={`${rowInput} w-24 shrink-0`}>
              <option value="">Anrede</option>
              <option value="Herr">Herr</option>
              <option value="Frau">Frau</option>
            </select>
            <input id="new-contact" name="contact_name" placeholder="Vor- und Nachname" autoComplete="off" className={rowInput} />
          </div>
        </InspectorRow>
        <InspectorRow label="Funktion" htmlFor="new-role">
          <input id="new-role" name="contact_role" placeholder="z. B. Geschäftsführer" className={rowInput} />
        </InspectorRow>
        <InspectorRow label="Telefon" htmlFor="new-phone">
          <input id="new-phone" name="contact_phone" type="tel" className={`${rowInput} tabular`} />
        </InspectorRow>
        <InspectorRow label="E-Mail" htmlFor="new-email">
          <input id="new-email" name="contact_email" type="email" className={rowInput} />
        </InspectorRow>
      </InspectorGroup>

      <InspectorGroup title="Firma">
        <InspectorRow label="Gewerk" htmlFor="new-industry">
          <input id="new-industry" name="industry" placeholder="z. B. Elektro" className={rowInput} />
        </InspectorRow>
        <InspectorRow label="Ort" htmlFor="new-city">
          <input id="new-city" name="city" className={rowInput} />
        </InspectorRow>
        <InspectorRow label="Telefon" htmlFor="new-company-phone">
          <input id="new-company-phone" name="phone" type="tel" placeholder="Zentrale" className={`${rowInput} tabular`} />
        </InspectorRow>
        <InspectorRow label="Website" htmlFor="new-website">
          <input id="new-website" name="website" inputMode="url" placeholder="firma.de" className={rowInput} />
        </InspectorRow>
        <InspectorRow label="Priorität" htmlFor="new-priority">
          <select id="new-priority" name="priority" defaultValue="" className={rowInput}>
            <option value="">Keine</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </InspectorRow>
        <InspectorRow label="Gruppe" htmlFor="new-group">
          <select id="new-group" name="group_id" defaultValue={group?.id ?? ""} className={rowInput}>
            <option value="">Keine</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </InspectorRow>
        <InspectorRow label="Quelle" htmlFor="new-source">
          <input id="new-source" name="source" placeholder="z. B. Empfehlung" className={rowInput} />
        </InspectorRow>
      </InspectorGroup>

      <InspectorGroup title="Nächster Schritt">
        <InspectorRow label="Was" htmlFor="new-next">
          <div className="flex gap-1.5">
            <select name="next_step_kind" aria-label="Art" defaultValue={group?.kind === "call" ? "call" : ""} className={`${rowInput} w-28 shrink-0`}>
              <option value="">Art …</option>
              {kinds.map((k) => (
                <option key={k} value={k}>{NEXT_STEP_KIND_LABEL[k]}</option>
              ))}
            </select>
            <input id="new-next" name="next_step" placeholder="z. B. Erstgespräch vereinbaren" className={rowInput} />
          </div>
        </InspectorRow>
        <InspectorRow label="Fällig am" htmlFor="new-due">
          <input id="new-due" name="next_step_due" type="date" className={`${rowInput} tabular`} />
        </InspectorRow>
        <InspectorRow label="Verantwortlich" htmlFor="new-owner">
          <select id="new-owner" name="owner_id" defaultValue={defaultOwnerId} className={rowInput}>
            <option value="">Niemand</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </InspectorRow>
      </InspectorGroup>

      <div className="flex items-center justify-end gap-3">
        <FormError message={state.error} />
        <SubmitButton pendingLabel="Legt an …">Lead anlegen</SubmitButton>
      </div>
    </form>
  );
}

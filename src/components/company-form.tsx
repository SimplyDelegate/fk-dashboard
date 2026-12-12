"use client";

import { useActionState } from "react";
import { saveCompany } from "@/app/actions/companies";
import { initialActionState } from "@/lib/action-state";
import { COMPANY_STATUSES, COMPANY_STATUS_LABEL, type CompanyStatus } from "@/lib/labels";
import type { Member } from "@/lib/dal";
import { FormError } from "./form-error";
import { SubmitButton } from "./submit-button";

export type CompanyFormValues = {
  id: string;
  name: string;
  status: CompanyStatus;
  contact_name: string | null;
  contact_email: string | null;
  owner_id: string | null;
  next_step: string | null;
  next_step_due: string | null;
  is_focus: boolean;
  note: string | null;
  drive_url: string | null;
};

export function CompanyForm({
  company,
  members,
  defaultOwnerId,
}: {
  company?: CompanyFormValues;
  members: Member[];
  defaultOwnerId: string;
}) {
  const [state, formAction] = useActionState(saveCompany, initialActionState);

  return (
    <form action={formAction} className="grid gap-x-10 gap-y-7 md:grid-cols-2">
      {company ? <input type="hidden" name="id" value={company.id} /> : null}

      <div className="field md:col-span-2">
        <label htmlFor="name" className="label">Name der Firma</label>
        <input id="name" name="name" required className="input font-display text-3xl" defaultValue={company?.name} autoComplete="organization" />
      </div>

      <div className="field">
        <label htmlFor="status" className="label">Status</label>
        <select id="status" name="status" className="input" defaultValue={company?.status ?? "lead"}>
          {COMPANY_STATUSES.map((s) => (
            <option key={s} value={s}>{COMPANY_STATUS_LABEL[s]}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="owner_id" className="label">Verantwortlich</label>
        <select id="owner_id" name="owner_id" className="input" defaultValue={company ? (company.owner_id ?? "") : defaultOwnerId}>
          <option value="">Niemand</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
      </div>

      <fieldset className="grid gap-x-10 gap-y-7 border-y border-line py-6 md:col-span-2 md:grid-cols-[2fr_1fr]">
        <legend className="eyebrow px-0">Was steht als Nächstes an?</legend>
        <div className="field">
          <label htmlFor="next_step" className="label">Nächster Schritt</label>
          <input id="next_step" name="next_step" className="input" defaultValue={company?.next_step ?? ""} placeholder="z. B. Angebot nachfassen" />
        </div>
        <div className="field">
          <label htmlFor="next_step_due" className="label">Fällig am</label>
          <input id="next_step_due" name="next_step_due" type="date" className="input tabular" defaultValue={company?.next_step_due ?? ""} />
        </div>
        <label className="flex items-start gap-3 md:col-span-2">
          <input type="checkbox" name="is_focus" defaultChecked={company?.is_focus} className="mt-1 size-4 accent-signal" />
          <span>
            <span className="block text-sm font-medium">Im Fokus</span>
            <span className="block text-sm text-muted">Maximal drei Fokus-Einträge pro Person. Sie stehen ganz oben auf der Übersicht.</span>
          </span>
        </label>
      </fieldset>

      <div className="field">
        <label htmlFor="contact_name" className="label">Ansprechpartner</label>
        <input id="contact_name" name="contact_name" className="input" defaultValue={company?.contact_name ?? ""} autoComplete="name" />
      </div>

      <div className="field">
        <label htmlFor="contact_email" className="label">E-Mail</label>
        <input id="contact_email" name="contact_email" type="email" className="input" defaultValue={company?.contact_email ?? ""} autoComplete="email" />
      </div>

      <div className="field md:col-span-2">
        <label htmlFor="drive_url" className="label">Drive-Ordner</label>
        <input id="drive_url" name="drive_url" type="url" inputMode="url" className="input" defaultValue={company?.drive_url ?? ""} placeholder="https://drive.google.com/…" />
      </div>

      <div className="field md:col-span-2">
        <label htmlFor="note" className="label">Notiz</label>
        <textarea id="note" name="note" rows={3} className="input resize-y" defaultValue={company?.note ?? ""} />
      </div>

      <div className="flex flex-col gap-2 md:col-span-2">
        <FormError message={state.error} />
        <div>
          <SubmitButton>{company ? "Änderungen speichern" : "Firma anlegen"}</SubmitButton>
        </div>
      </div>
    </form>
  );
}

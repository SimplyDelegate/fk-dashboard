"use client";

import { useActionState, useState } from "react";
import { addPayment } from "@/app/actions/revenue";
import { initialActionState } from "@/lib/action-state";
import { projectTitle } from "@/lib/labels";
import type { CompanyOption, ProjectOption } from "@/lib/dal";
import { FormError } from "./form-error";
import { SubmitButton } from "./submit-button";

export function PaymentForm({
  companies,
  projects,
  today,
}: {
  companies: CompanyOption[];
  projects: ProjectOption[];
  today: string;
}) {
  const [state, formAction] = useActionState(addPayment, initialActionState);
  const [companyId, setCompanyId] = useState("");
  const companyProjects = projects.filter((p) => p.company_id === companyId);

  return (
    <form action={formAction} className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
      <div className="field">
        <label htmlFor="amount" className="label">Betrag in €</label>
        <input id="amount" name="amount" required inputMode="decimal" className="input tabular text-xl font-semibold" placeholder="0" />
      </div>
      <div className="field">
        <label htmlFor="paid_on" className="label">Eingegangen am</label>
        <input id="paid_on" name="paid_on" type="date" required className="input tabular" defaultValue={today} />
      </div>
      <div className="field">
        <label htmlFor="company_id" className="label">Firma</label>
        <select id="company_id" name="company_id" required className="input" value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
          <option value="" disabled>Bitte wählen</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="project_id" className="label">Projekt (optional)</label>
        <select id="project_id" name="project_id" className="input" disabled={companyProjects.length === 0} defaultValue="">
          <option value="">Kein Projekt</option>
          {companyProjects.map((p) => (
            <option key={p.id} value={p.id}>{projectTitle(p.name)}</option>
          ))}
        </select>
      </div>
      <div className="field sm:col-span-2">
        <label htmlFor="note" className="label">Notiz</label>
        <input id="note" name="note" className="input" placeholder="z. B. Rechnung 2026-041" />
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2">
        <FormError message={state.error} />
        <div>
          <SubmitButton pendingLabel="Trägt ein …">Zahlung eintragen</SubmitButton>
        </div>
      </div>
    </form>
  );
}

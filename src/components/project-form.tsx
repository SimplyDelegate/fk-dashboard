"use client";

import { useActionState } from "react";
import { saveProject } from "@/app/actions/projects";
import { initialActionState } from "@/lib/action-state";
import { PROJECT_STATUSES, PROJECT_STATUS_LABEL, type ProjectStatus } from "@/lib/labels";
import { centsToInput } from "@/lib/money";
import type { CompanyOption, Member } from "@/lib/dal";
import { FormError } from "./form-error";
import { SubmitButton } from "./submit-button";

export type ProjectFormValues = {
  id: string;
  name: string | null;
  company_id: string | null;
  status: ProjectStatus;
  owner_id: string | null;
  deadline: string | null;
  next_step: string | null;
  next_step_due: string | null;
  is_focus: boolean;
  value_cents: number | null;
};

export function ProjectForm({
  project,
  companies,
  members,
  defaultOwnerId,
  defaultCompanyId,
}: {
  project?: ProjectFormValues;
  companies: CompanyOption[];
  members: Member[];
  defaultOwnerId: string;
  defaultCompanyId?: string;
}) {
  const [state, formAction] = useActionState(saveProject, initialActionState);

  return (
    <form action={formAction} className="grid gap-x-10 gap-y-7 md:grid-cols-2">
      {project ? <input type="hidden" name="id" value={project.id} /> : null}

      <div className="field md:col-span-2">
        <label htmlFor="name" className="label">Projektname</label>
        <input id="name" name="name" className="input font-display text-3xl" defaultValue={project?.name ?? ""} placeholder="Ohne Titel" />
      </div>

      <div className="field">
        <label htmlFor="company_id" className="label">Firma</label>
        <select id="company_id" name="company_id" className="input" defaultValue={project ? (project.company_id ?? "") : (defaultCompanyId ?? "")}>
          <option value="">Keine Firma</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="status" className="label">Status</label>
        <select id="status" name="status" className="input" defaultValue={project?.status ?? "planned"}>
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>{PROJECT_STATUS_LABEL[s]}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="owner_id" className="label">Verantwortlich</label>
        <select id="owner_id" name="owner_id" className="input" defaultValue={project ? (project.owner_id ?? "") : defaultOwnerId}>
          <option value="">Niemand</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="deadline" className="label">Deadline</label>
        <input id="deadline" name="deadline" type="date" className="input tabular" defaultValue={project?.deadline ?? ""} />
      </div>

      <fieldset className="grid gap-x-10 gap-y-7 border-y border-line py-6 md:col-span-2 md:grid-cols-[2fr_1fr]">
        <legend className="eyebrow px-0">Was steht als Nächstes an?</legend>
        <div className="field">
          <label htmlFor="next_step" className="label">Nächster Schritt</label>
          <input id="next_step" name="next_step" className="input" defaultValue={project?.next_step ?? ""} placeholder="z. B. Entwurf an Kunden schicken" />
        </div>
        <div className="field">
          <label htmlFor="next_step_due" className="label">Fällig am</label>
          <input id="next_step_due" name="next_step_due" type="date" className="input tabular" defaultValue={project?.next_step_due ?? ""} />
        </div>
        <label className="flex items-start gap-3 md:col-span-2">
          <input type="checkbox" name="is_focus" defaultChecked={project?.is_focus} className="mt-1 size-4 accent-signal" />
          <span>
            <span className="block text-sm font-medium">Im Fokus</span>
            <span className="block text-sm text-muted">Maximal drei Fokus-Einträge pro Person. Fertige Projekte fallen automatisch raus.</span>
          </span>
        </label>
      </fieldset>

      <div className="field">
        <label htmlFor="value" className="label">Auftragswert in €</label>
        <input id="value" name="value" inputMode="decimal" className="input tabular" defaultValue={centsToInput(project?.value_cents)} placeholder="z. B. 4.500" />
      </div>

      <div className="flex flex-col gap-2 md:col-span-2">
        <FormError message={state.error} />
        <div>
          <SubmitButton>{project ? "Änderungen speichern" : "Projekt anlegen"}</SubmitButton>
        </div>
      </div>
    </form>
  );
}

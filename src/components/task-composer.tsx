"use client";

import { useActionState, useState } from "react";
import { addTask } from "@/app/actions/tasks";
import { initialActionState } from "@/lib/action-state";
import type { Member, TaskProjectOption } from "@/lib/dal";
import { FormError } from "./form-error";
import { SubmitButton } from "./submit-button";

/**
 * One-line quick add. The project and person stay selected after saving,
 * so several tasks for the same project can be entered in a row.
 */
export function TaskComposer({
  projects,
  members,
  defaultOwnerId,
  fixedProjectId,
}: {
  projects: TaskProjectOption[];
  members: Member[];
  defaultOwnerId: string;
  /** When set, tasks go to this project and the project picker is hidden. */
  fixedProjectId?: string;
}) {
  const [state, formAction] = useActionState(addTask, initialActionState);
  const [projectId, setProjectId] = useState(fixedProjectId ?? "");
  const [ownerId, setOwnerId] = useState(defaultOwnerId);

  return (
    <form action={formAction} className="border-b border-line pb-3">
      <div className="flex flex-col gap-x-5 gap-y-3 lg:flex-row lg:items-end">
        <div className="field flex-1">
          <label htmlFor="task-title" className="sr-only">Neue Aufgabe</label>
          <input
            id="task-title"
            name="title"
            required
            autoComplete="off"
            className="input text-lg"
            placeholder="Neue Aufgabe …"
          />
        </div>
        <div className="grid grid-cols-2 gap-x-5 gap-y-3 sm:flex sm:items-end">
          {fixedProjectId ? (
            <input type="hidden" name="project_id" value={fixedProjectId} />
          ) : (
            <div className="field col-span-2 sm:w-56">
              <label htmlFor="task-project" className="eyebrow">Projekt</label>
              <select id="task-project" name="project_id" className="input text-sm" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                <option value="">Ohne Projekt</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>
          )}
          <div className="field sm:w-32">
            <label htmlFor="task-owner" className="eyebrow">Wer</label>
            <select id="task-owner" name="owner_id" className="input text-sm" value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
              <option value="">Niemand</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div className="field sm:w-36">
            <label htmlFor="task-due" className="eyebrow">Fällig</label>
            <input id="task-due" name="due_on" type="date" className="input tabular text-sm" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <SubmitButton className="btn-primary w-full sm:w-auto" pendingLabel="…">Hinzufügen</SubmitButton>
          </div>
        </div>
      </div>
      <FormError message={state.error} />
    </form>
  );
}

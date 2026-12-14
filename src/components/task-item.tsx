"use client";

import { useActionState, useOptimistic, useState, useTransition } from "react";
import { deleteTask, setTaskDone, updateTask } from "@/app/actions/tasks";
import { initialActionState } from "@/lib/action-state";
import type { Member, Task, TaskProjectOption } from "@/lib/dal";
import { projectTitle } from "@/lib/labels";
import { DueDate } from "./due-date";
import { FormError } from "./form-error";
import { SubmitButton } from "./submit-button";

export function TaskItem({
  task,
  today,
  projects,
  members,
}: {
  task: Task;
  today: string;
  projects: TaskProjectOption[];
  members: Member[];
}) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [done, setOptimisticDone] = useOptimistic(task.done_at !== null);

  function toggle() {
    const next = !done;
    setError(null);
    startTransition(async () => {
      setOptimisticDone(next);
      const result = await setTaskDone(task.id, next);
      if (result.error) setError(result.error);
    });
  }

  if (editing) {
    return <TaskEditor task={task} projects={projects} members={members} onClose={() => setEditing(false)} />;
  }

  return (
    <li className="group grid grid-cols-[auto_1fr_auto] items-start gap-x-4 py-3.5">
      <input
        type="checkbox"
        checked={done}
        onChange={toggle}
        disabled={isPending}
        aria-label={done ? `„${task.title}“ wieder öffnen` : `„${task.title}“ erledigt`}
        className="mt-1 size-[1.125rem] cursor-pointer accent-ink"
      />
      <div className="min-w-0">
        <p className={`break-words ${done ? "text-muted line-through decoration-muted" : ""}`}>{task.title}</p>
        <p className="mt-0.5 flex flex-wrap gap-x-3 text-xs text-muted">
          {task.owner ? <span>{task.owner.name}</span> : null}
        </p>
        {error ? <FormError message={error} /> : null}
      </div>
      <div className="flex items-baseline gap-3 text-sm">
        {!done && task.due_on ? <DueDate due={task.due_on} today={today} /> : null}
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="text-xs text-muted hover:text-ink sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          Bearbeiten<span className="sr-only">: {task.title}</span>
        </button>
      </div>
    </li>
  );
}

function TaskEditor({
  task,
  projects,
  members,
  onClose,
}: {
  task: Task;
  projects: TaskProjectOption[];
  members: Member[];
  onClose: () => void;
}) {
  const [state, formAction] = useActionState(async (prev: typeof initialActionState, formData: FormData) => {
    const result = await updateTask(prev, formData);
    if (!result.error) onClose();
    return result;
  }, initialActionState);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();

  // Keep the current project selectable even if it is already done.
  const projectOptions =
    task.project && !projects.some((p) => p.id === task.project?.id)
      ? [{ id: task.project.id, label: projectTitle(task.project.name) }, ...projects]
      : projects;

  const ids = `task-${task.id}`;

  return (
    <li className="py-4">
      <form action={formAction} className="grid gap-x-6 gap-y-4 bg-sheet p-4 sm:grid-cols-3">
        <input type="hidden" name="id" value={task.id} />
        <div className="field sm:col-span-3">
          <label htmlFor={`${ids}-title`} className="eyebrow">Aufgabe</label>
          <input id={`${ids}-title`} name="title" required defaultValue={task.title} className="input" autoFocus />
        </div>
        <div className="field">
          <label htmlFor={`${ids}-project`} className="eyebrow">Projekt</label>
          <select id={`${ids}-project`} name="project_id" defaultValue={task.project_id ?? ""} className="input text-sm">
            <option value="">Ohne Projekt</option>
            {projectOptions.map((p) => (
              <option key={p.id} value={p.id}>{p.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${ids}-owner`} className="eyebrow">Wer</label>
          <select id={`${ids}-owner`} name="owner_id" defaultValue={task.owner_id ?? ""} className="input text-sm">
            <option value="">Niemand</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor={`${ids}-due`} className="eyebrow">Fällig</label>
          <input id={`${ids}-due`} name="due_on" type="date" defaultValue={task.due_on ?? ""} className="input tabular text-sm" />
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
          <SubmitButton>Speichern</SubmitButton>
          <button type="button" className="btn-quiet" onClick={onClose}>Abbrechen</button>
          <button
            type="button"
            className="btn-danger ml-auto"
            disabled={deleting}
            onClick={() =>
              startDelete(async () => {
                const result = await deleteTask(task.id);
                if (result.error) setDeleteError(result.error);
              })
            }
          >
            {deleting ? "Löscht …" : "Löschen"}
          </button>
        </div>
        <div className="sm:col-span-3">
          <FormError message={state.error ?? deleteError} />
        </div>
      </form>
    </li>
  );
}

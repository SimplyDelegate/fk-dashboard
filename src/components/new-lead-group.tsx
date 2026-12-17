"use client";

import { usePathname } from "next/navigation";
import { useActionState, useState } from "react";
import { createLeadGroup } from "@/app/actions/leads";
import { initialActionState } from "@/lib/action-state";
import { LEAD_GROUP_KINDS, LEAD_GROUP_KIND_HINT, LEAD_GROUP_KIND_LABEL } from "@/lib/crm";
import { PlusIcon } from "./icons";
import { SubmitButton } from "./submit-button";

/**
 * "Neue Gruppe" at the end of the leads section. Opens in place, like a new
 * folder in the Finder sidebar; after creating, the app moves to the group.
 */
export function NewLeadGroup() {
  const pathname = usePathname();
  // The form belongs to the page it was opened on, so it closes after the redirect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const [state, formAction] = useActionState(createLeadGroup, initialActionState);
  const open = openOn !== null && openOn === pathname;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpenOn(pathname)}
        className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-[0.8125rem] text-muted transition-colors hover:bg-ink/[0.05] hover:text-ink"
      >
        <PlusIcon size={15} />
        Neue Gruppe
      </button>
    );
  }

  return (
    <form
      action={formAction}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpenOn(null);
      }}
      className="mt-1 space-y-2 rounded-xl bg-paper p-2.5 shadow-panel"
    >
      <label className="block">
        <span className="sr-only">Name der Gruppe</span>
        <input
          name="name"
          required
          maxLength={40}
          autoFocus
          placeholder="Name, z. B. Messe 2027"
          className="input py-1 text-[0.8125rem]"
        />
      </label>
      <fieldset className="space-y-0.5">
        <legend className="mb-1 px-0.5 text-[0.6875rem] font-medium text-muted">Art</legend>
        {LEAD_GROUP_KINDS.map((kind) => (
          <label key={kind} className="flex cursor-pointer items-start gap-2 rounded-md px-1 py-1 hover:bg-sheet">
            <input type="radio" name="kind" value={kind} defaultChecked={kind === "list"} className="mt-0.5 accent-accent" />
            <span className="min-w-0">
              <span className="block text-[0.8125rem] leading-tight">{LEAD_GROUP_KIND_LABEL[kind]}</span>
              <span className="block text-[0.6875rem] leading-tight text-muted">{LEAD_GROUP_KIND_HINT[kind]}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {state.error ? (
        <p role="alert" className="text-[0.75rem] text-signal">
          {state.error}
        </p>
      ) : null}
      <div className="flex justify-end gap-1.5">
        <button type="button" onClick={() => setOpenOn(null)} className="btn-quiet px-2.5 py-1 text-[0.8125rem]">
          Abbrechen
        </button>
        <SubmitButton className="btn-primary px-2.5 py-1 text-[0.8125rem]" pendingLabel="Legt an …">
          Anlegen
        </SubmitButton>
      </div>
    </form>
  );
}

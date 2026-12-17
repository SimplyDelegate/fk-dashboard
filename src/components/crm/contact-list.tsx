"use client";

import { useActionState, useEffect, useState } from "react";
import { deleteContact, saveContact } from "@/app/actions/leads";
import { FormError } from "@/components/form-error";
import { MailIcon, PhoneIcon, PlusIcon } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { telHref } from "@/lib/crm";
import type { Contact } from "@/lib/leads";
import { rowInput } from "./inspector";

export function ContactList({ companyId, contacts }: { companyId: string; contacts: Contact[] }) {
  const [editing, setEditing] = useState<string | "new" | null>(contacts.length === 0 ? "new" : null);

  return (
    <section className="space-y-1.5">
      <div className="flex items-baseline justify-between px-1">
        <h3 className="eyebrow">Ansprechpartner</h3>
        {editing !== "new" ? (
          <button type="button" onClick={() => setEditing("new")} className="inline-flex items-center gap-1 text-[0.8125rem] text-accent hover:underline">
            <PlusIcon size={12} />
            Hinzufügen
          </button>
        ) : null}
      </div>
      <div className="group-box divide-y divide-line/80">
        {contacts.map((contact) =>
          editing === contact.id ? (
            <ContactEditor key={contact.id} companyId={companyId} contact={contact} onDone={() => setEditing(null)} />
          ) : (
            <div key={contact.id} className="flex items-start gap-3 px-3 py-2.5">
              <span
                aria-hidden="true"
                className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#b8b8bd] to-[#8e8e93] text-[0.8125rem] font-semibold text-white"
              >
                {(contact.name ?? contact.email ?? "?").slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-[0.875rem] font-medium">
                  <span className="truncate">
                    {contact.salutation ? `${contact.salutation} ` : ""}
                    {contact.name ?? "Ohne Namen"}
                  </span>
                  {contact.is_primary && contacts.length > 1 ? (
                    <span className="rounded-full bg-well px-1.5 text-[0.6875rem] font-medium text-ink-soft">Haupt</span>
                  ) : null}
                </p>
                {contact.role ? <p className="text-xs text-muted">{contact.role}</p> : null}
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {contact.phone ? (
                    <a href={telHref(contact.phone)} className="inline-flex items-center gap-1.5 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-on-accent hover:bg-accent-strong">
                      <PhoneIcon size={12} />
                      <span className="tabular">{contact.phone}</span>
                    </a>
                  ) : null}
                  {contact.email ? (
                    <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-1.5 rounded-full bg-paper px-2.5 py-0.5 text-xs text-ink shadow-control hover:bg-sheet">
                      <MailIcon size={12} />
                      {contact.email}
                    </a>
                  ) : null}
                </div>
              </div>
              <button type="button" onClick={() => setEditing(contact.id)} className="text-[0.8125rem] text-accent hover:underline">
                Bearbeiten
              </button>
            </div>
          ),
        )}
        {editing === "new" ? (
          <ContactEditor companyId={companyId} isFirst={contacts.length === 0} onDone={() => setEditing(null)} />
        ) : null}
      </div>
    </section>
  );
}

type SaveState = ActionState & { ok?: number };

function ContactEditor({
  companyId,
  contact,
  isFirst = false,
  onDone,
}: {
  companyId: string;
  contact?: Contact;
  isFirst?: boolean;
  onDone: () => void;
}) {
  const [state, formAction] = useActionState(async (prev: SaveState, formData: FormData): Promise<SaveState> => {
    const result = await saveContact(prev, formData);
    return { ...result, ok: result.error ? undefined : Date.now() };
  }, initialActionState as SaveState);

  useEffect(() => {
    if (state.ok) onDone();
  }, [state.ok, onDone]);

  const id = contact?.id ?? "neu";
  return (
    <div className="space-y-2 px-3 py-3">
      <form action={formAction} className="grid gap-2 sm:grid-cols-[6rem_1fr]">
        <input type="hidden" name="company_id" value={companyId} />
        {contact ? <input type="hidden" name="id" value={contact.id} /> : null}
        <select name="salutation" aria-label="Anrede" defaultValue={contact?.salutation ?? ""} className={`${rowInput} bg-paper shadow-control`}>
          <option value="">Anrede</option>
          <option value="Herr">Herr</option>
          <option value="Frau">Frau</option>
        </select>
        <input name="name" aria-label="Name" placeholder="Vor- und Nachname" defaultValue={contact?.name ?? ""} autoComplete="off" className={`${rowInput} bg-paper shadow-control`} />
        <input name="role" aria-label="Funktion" placeholder="Funktion, z. B. Geschäftsführer" defaultValue={contact?.role ?? ""} className={`${rowInput} bg-paper shadow-control sm:col-span-2`} />
        <input name="phone" type="tel" aria-label="Telefon" placeholder="Telefon" defaultValue={contact?.phone ?? ""} className={`${rowInput} bg-paper shadow-control tabular sm:col-span-2`} />
        <input name="email" type="email" aria-label="E-Mail" placeholder="E-Mail" defaultValue={contact?.email ?? ""} className={`${rowInput} bg-paper shadow-control sm:col-span-2`} />
        <label className="flex items-center gap-2 text-[0.8125rem] text-ink-soft sm:col-span-2">
          <input type="checkbox" name="is_primary" defaultChecked={contact ? contact.is_primary : isFirst} className="size-3.5" />
          Hauptansprechpartner
        </label>
        <div className="flex items-center justify-end gap-2 sm:col-span-2">
          <FormError message={state.error} />
          <button type="button" onClick={onDone} className="btn-quiet">Abbrechen</button>
          <SubmitButton>Sichern</SubmitButton>
        </div>
      </form>
      {contact ? (
        <form action={deleteContact} className="flex justify-start">
          <input type="hidden" name="id" value={contact.id} />
          <button type="submit" className="text-[0.8125rem] text-signal hover:underline" aria-describedby={`contact-${id}`}>
            Ansprechpartner entfernen
          </button>
        </form>
      ) : null}
    </div>
  );
}

"use client";

import { useActionState, useEffect, useState } from "react";
import { updateLead } from "@/app/actions/leads";
import { FormError } from "@/components/form-error";
import { SubmitButton } from "@/components/submit-button";
import { initialActionState, type ActionState } from "@/lib/action-state";
import { LEAD_CHANNELS, LEAD_CHANNEL_LABEL, NEXT_STEP_KIND_LABEL, PRIORITIES, type NextStepKind } from "@/lib/crm";
import { COMPANY_STATUSES, COMPANY_STATUS_LABEL } from "@/lib/labels";
import type { Member } from "@/lib/dal";
import type { LeadDetail } from "@/lib/leads";
import { InspectorGroup, InspectorRow, rowInput } from "./inspector";

type SaveState = ActionState & { at?: number };

export function LeadForm({ lead, members }: { lead: LeadDetail; members: Member[] }) {
  const [state, formAction] = useActionState(async (prev: SaveState, formData: FormData): Promise<SaveState> => {
    const result = await updateLead(prev, formData);
    return { ...result, at: result.error ? undefined : Date.now() };
  }, initialActionState as SaveState);
  const [dismissedAt, setDismissedAt] = useState<number | undefined>(undefined);
  const showSaved = state.at !== undefined && state.at !== dismissedAt;

  // The confirmation fades after a moment.
  useEffect(() => {
    if (!state.at) return;
    const at = state.at;
    const timer = setTimeout(() => setDismissedAt(at), 2500);
    return () => clearTimeout(timer);
  }, [state.at]);

  const field = (name: keyof LeadDetail) => `lead-${lead.id}-${name}`;
  const kinds = Object.keys(NEXT_STEP_KIND_LABEL) as NextStepKind[];

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="id" value={lead.id} />

      <InspectorGroup title="Nächster Schritt">
        <InspectorRow label="Was" htmlFor={field("next_step")}>
          <div className="flex gap-1.5">
            <select name="next_step_kind" aria-label="Art" defaultValue={lead.next_step_kind ?? ""} className={`${rowInput} w-28 shrink-0`}>
              <option value="">Art …</option>
              {kinds.map((k) => (
                <option key={k} value={k}>{NEXT_STEP_KIND_LABEL[k]}</option>
              ))}
            </select>
            <input id={field("next_step")} name="next_step" defaultValue={lead.next_step ?? ""} placeholder="z. B. Angebot nachfassen" className={rowInput} />
          </div>
        </InspectorRow>
        <InspectorRow label="Fällig am" htmlFor={field("next_step_due")}>
          <input id={field("next_step_due")} name="next_step_due" type="date" defaultValue={lead.next_step_due ?? ""} className={`${rowInput} tabular`} />
        </InspectorRow>
        <InspectorRow label="Verantwortlich" htmlFor={field("owner_id")}>
          <select id={field("owner_id")} name="owner_id" defaultValue={lead.owner_id ?? ""} className={rowInput}>
            <option value="">Niemand</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </InspectorRow>
        <InspectorRow label="Fokus">
          <label className="flex items-center gap-2 px-2 py-1 text-[0.875rem]">
            <input type="checkbox" name="is_focus" defaultChecked={lead.is_focus} className="size-3.5" />
            Oben auf der Übersicht zeigen
          </label>
        </InspectorRow>
      </InspectorGroup>

      <InspectorGroup title="Firma">
        <InspectorRow label="Name" htmlFor={field("name")}>
          <input id={field("name")} name="name" required defaultValue={lead.name} autoComplete="organization" className={`${rowInput} font-medium`} />
        </InspectorRow>
        <InspectorRow label="Telefon" htmlFor={field("phone")}>
          <input id={field("phone")} name="phone" type="tel" defaultValue={lead.phone ?? ""} placeholder="Zentrale" className={`${rowInput} tabular`} />
        </InspectorRow>
        <InspectorRow label="E-Mail" htmlFor={field("email")}>
          <input id={field("email")} name="email" type="email" defaultValue={lead.email ?? ""} placeholder="info@…" className={rowInput} />
        </InspectorRow>
        <InspectorRow label="Website" htmlFor={field("website")}>
          <input id={field("website")} name="website" inputMode="url" defaultValue={lead.website ?? ""} placeholder="firma.de" className={rowInput} />
        </InspectorRow>
        <InspectorRow label="Straße" htmlFor={field("street")}>
          <input id={field("street")} name="street" defaultValue={lead.street ?? ""} autoComplete="street-address" className={rowInput} />
        </InspectorRow>
        <InspectorRow label="PLZ, Ort" htmlFor={field("postal_code")}>
          <div className="flex gap-1.5">
            <input id={field("postal_code")} name="postal_code" defaultValue={lead.postal_code ?? ""} inputMode="numeric" className={`${rowInput} w-20 shrink-0 tabular`} />
            <input name="city" aria-label="Ort" defaultValue={lead.city ?? ""} className={rowInput} />
          </div>
        </InspectorRow>
      </InspectorGroup>

      <InspectorGroup title="Einordnung">
        <InspectorRow label="Status" htmlFor={field("status")}>
          <select id={field("status")} name="status" defaultValue={lead.status} className={rowInput}>
            {COMPANY_STATUSES.map((s) => (
              <option key={s} value={s}>{COMPANY_STATUS_LABEL[s]}</option>
            ))}
          </select>
        </InspectorRow>
        <InspectorRow label="Priorität" htmlFor={field("priority")}>
          <select id={field("priority")} name="priority" defaultValue={lead.priority ?? ""} className={rowInput}>
            <option value="">Keine</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </InspectorRow>
        <InspectorRow label="Gewerk" htmlFor={field("industry")}>
          <input id={field("industry")} name="industry" defaultValue={lead.industry ?? ""} className={rowInput} />
        </InspectorRow>
        <InspectorRow label="Rechtsform" htmlFor={field("legal_form")}>
          <input id={field("legal_form")} name="legal_form" defaultValue={lead.legal_form ?? ""} className={rowInput} />
        </InspectorRow>
        <InspectorRow label="Größe" htmlFor={field("size_hint")}>
          <input id={field("size_hint")} name="size_hint" defaultValue={lead.size_hint ?? ""} placeholder="z. B. 2 GF, seit 1950" className={rowInput} />
        </InspectorRow>
        <InspectorRow label="Bereich" htmlFor={field("channel")}>
          <select id={field("channel")} name="channel" defaultValue={lead.channel ?? ""} className={rowInput}>
            <option value="">Keiner</option>
            {LEAD_CHANNELS.map((c) => (
              <option key={c} value={c}>{LEAD_CHANNEL_LABEL[c]}</option>
            ))}
          </select>
        </InspectorRow>
        <InspectorRow label="Quelle" htmlFor={field("source")}>
          <input id={field("source")} name="source" defaultValue={lead.source ?? ""} placeholder="z. B. Empfehlung, Flyer" className={rowInput} />
        </InspectorRow>
        {lead.lead_stage === "lost" ? (
          <InspectorRow label="Verlustgrund" htmlFor={field("lost_reason")}>
            <input id={field("lost_reason")} name="lost_reason" defaultValue={lead.lost_reason ?? ""} className={rowInput} />
          </InspectorRow>
        ) : null}
        <InspectorRow label="Widerspruch">
          <label className="flex items-start gap-2 px-2 py-1 text-[0.875rem]">
            <input type="checkbox" name="do_not_contact" defaultChecked={lead.do_not_contact} className="mt-0.5 size-3.5" />
            <span>
              Nicht mehr kontaktieren
              <span className="block text-xs text-muted">Werbewiderspruch. Fällt aus der Anrufliste.</span>
            </span>
          </label>
        </InspectorRow>
        <InspectorRow label="Drive-Ordner" htmlFor={field("drive_url")}>
          <input id={field("drive_url")} name="drive_url" type="url" inputMode="url" defaultValue={lead.drive_url ?? ""} placeholder="https://drive.google.com/…" className={rowInput} />
        </InspectorRow>
      </InspectorGroup>

      <InspectorGroup title="Notiz">
        <textarea
          name="note"
          rows={3}
          aria-label="Notiz"
          defaultValue={lead.note ?? ""}
          placeholder="Dauerhafte Infos zur Firma. Gespräche gehören in den Verlauf."
          className={`${rowInput} block resize-y rounded-xl px-3 py-2`}
        />
      </InspectorGroup>

      <div className="sticky bottom-0 -mx-1 flex items-center justify-end gap-3 bg-gradient-to-t from-paper via-paper to-transparent px-1 pt-4 pb-1">
        <FormError message={state.error} />
        <span role="status" className={`text-[0.8125rem] text-ok transition-opacity ${showSaved ? "opacity-100" : "opacity-0"}`}>
          Gesichert
        </span>
        <SubmitButton pendingLabel="Sichert …">Sichern</SubmitButton>
      </div>
    </form>
  );
}

import Link from "next/link";
import { addToCallList, markMailed, removeFromCallList } from "@/app/actions/leads";
import { BlockIcon, GlobeIcon, LetterIcon, PhoneIcon, PinIcon } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";
import { MAX_CALL_ATTEMPTS, leadGroupPath, type LeadGroup, telHref, websiteHref, websiteLabel } from "@/lib/crm";
import { formatAgo, formatDate, formatShortDate } from "@/lib/dates";
import type { Member } from "@/lib/dal";
import type { LeadDetail } from "@/lib/leads";
import { ActivityComposer } from "./activity-composer";
import { ActivityTimeline } from "./activity-timeline";
import { PriorityBadge, StageBadge } from "./badges";
import { ContactList } from "./contact-list";
import { LeadForm } from "./lead-form";
import { StagePath } from "./stage-path";

/** Actions shown in the window's toolbar: stage, call, call list. */
export function LeadActions({ lead }: { lead: LeadDetail }) {
  const phone = lead.contacts.find((c) => c.is_primary)?.phone ?? lead.contacts.find((c) => c.phone)?.phone ?? lead.phone;
  const onCallList = lead.next_step_kind === "call";
  return (
    <>
      <div className="min-w-0 flex-1">
        <StagePath id={lead.id} stage={lead.lead_stage} />
      </div>
      <div className="flex items-center gap-2">
        {phone && !lead.do_not_contact ? (
          <a href={telHref(phone)} className="btn-primary">
            <PhoneIcon size={14} />
            Anrufen
          </a>
        ) : null}
        {lead.group?.kind === "mail" && !lead.do_not_contact ? (
          <form action={markMailed}>
            <input type="hidden" name="ids" value={lead.id} />
            <SubmitButton className="btn-quiet" pendingLabel="Trägt ein …">
              <LetterIcon size={14} />
              Flyer heute versendet
            </SubmitButton>
          </form>
        ) : null}
        {lead.do_not_contact || lead.group?.kind === "mail" ? null : onCallList ? (
          <form action={removeFromCallList}>
            <input type="hidden" name="id" value={lead.id} />
            <SubmitButton className="btn-quiet" pendingLabel="Entfernt …">Von der Anrufliste</SubmitButton>
          </form>
        ) : (
          <form action={addToCallList}>
            <input type="hidden" name="ids" value={lead.id} />
            <SubmitButton className="btn-quiet" pendingLabel="Setzt …">Auf die Anrufliste</SubmitButton>
          </form>
        )}
      </div>
    </>
  );
}

export function LeadDetailView({ lead, members, groups, today }: { lead: LeadDetail; members: Member[]; groups: LeadGroup[]; today: string }) {
  const address = [lead.street, [lead.postal_code, lead.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const mapsHref = address ? `https://maps.apple.com/?q=${encodeURIComponent(`${lead.name}, ${address}`)}` : null;

  return (
    <div className="grid gap-x-8 gap-y-6 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:p-6">
      <div className="space-y-5">
        <header className="space-y-2 px-1">
          <div className="flex flex-wrap items-center gap-2">
            <PriorityBadge priority={lead.priority} />
            <StageBadge stage={lead.lead_stage} />
            {lead.industry ? <span className="text-[0.8125rem] text-ink-soft">{lead.industry}</span> : null}
            {lead.legal_form ? <span className="text-[0.8125rem] text-muted">· {lead.legal_form}</span> : null}
            {lead.group ? (
              <Link
                href={leadGroupPath(lead.group)}
                className="rounded-full bg-accent-soft px-2 py-0.5 text-[0.75rem] font-medium text-accent hover:bg-accent hover:text-on-accent"
              >
                {lead.group.name}
              </Link>
            ) : null}
            {lead.last_mailed_on ? (
              <span className="text-[0.8125rem] text-muted">· Flyer am {formatShortDate(lead.last_mailed_on)}</span>
            ) : null}
          </div>
          <h2 className="font-display text-[1.625rem] leading-tight">{lead.name}</h2>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.8125rem]">
            {mapsHref ? (
              <a href={mapsHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-ink-soft hover:text-accent">
                <PinIcon size={13} />
                {address}
              </a>
            ) : null}
            {lead.website ? (
              <a href={websiteHref(lead.website)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent hover:underline">
                <GlobeIcon size={13} />
                {websiteLabel(lead.website)}
              </a>
            ) : null}
          </div>
          {lead.do_not_contact ? (
            <p className="flex items-center gap-2 rounded-lg bg-signal-soft px-3 py-2 text-[0.8125rem] text-signal">
              <BlockIcon size={14} />
              Werbewiderspruch: diese Firma nicht mehr kontaktieren.
            </p>
          ) : null}
          {lead.next_step_kind === "call" && lead.call_attempts >= MAX_CALL_ATTEMPTS ? (
            <p className="rounded-lg bg-warn-soft px-3 py-2 text-[0.8125rem] text-warn">
              {lead.call_attempts} Anrufversuche ohne Erfolg. Anderen Weg probieren oder von der Liste nehmen.
            </p>
          ) : null}
          <p className="text-xs text-muted">
            Angelegt am {formatDate(lead.created_at.slice(0, 10))}
            {lead.last_activity_at ? ` · letzter Kontakt ${formatAgo(lead.last_activity_at, today)}` : " · noch kein Kontakt"}
            {lead.customer_since ? ` · Kunde seit ${formatDate(lead.customer_since)}` : ""}
          </p>
        </header>

        <ContactList companyId={lead.id} contacts={lead.contacts} />
        <LeadForm key={`${lead.id}-${lead.lead_stage}-${lead.next_step_due}-${lead.next_step_kind}`} lead={lead} members={members} groups={groups} />
      </div>

      <div className="space-y-5 lg:border-l lg:border-line lg:pl-8">
        <h3 className="eyebrow px-1">Verlauf</h3>
        <ActivityComposer companyId={lead.id} today={today} />
        <ActivityTimeline activities={lead.activities} today={today} />
      </div>
    </div>
  );
}

import { notFound } from "next/navigation";
import { getMembers, requireMember } from "@/lib/dal";
import { todayIso } from "@/lib/dates";
import { getLead, listLeadGroups } from "@/lib/leads";
import { LeadActions, LeadDetailView } from "./lead-detail";
import { MacWindow } from "./mac-window";
import { NewLeadForm } from "./new-lead-form";

const UUID = /^[0-9a-f-]{36}$/i;

/**
 * Renders the window for `?lead=<id>` or `?lead=neu` on top of a list page.
 * `closeHref` is the list URL without the parameter.
 */
export async function LeadWindow({ lead, closeHref, returnTo }: { lead: string; closeHref: string; returnTo: string }) {
  const { member } = await requireMember();
  const [members, groups] = await Promise.all([getMembers(), listLeadGroups()]);

  if (lead === "neu") {
    return (
      <MacWindow title="Neuer Lead" closeHref={closeHref}>
        <NewLeadForm members={members} groups={groups} defaultOwnerId={member.id} returnTo={returnTo} />
      </MacWindow>
    );
  }

  if (!UUID.test(lead)) notFound();
  const detail = await getLead(lead);
  if (!detail) notFound();

  const subtitle = [detail.industry, detail.city].filter(Boolean).join(" · ");
  return (
    <MacWindow
      key={detail.id}
      title={detail.name}
      subtitle={subtitle || undefined}
      closeHref={closeHref}
      expandHref={`/firmen/${detail.id}`}
      toolbar={<LeadActions lead={detail} />}
    >
      <LeadDetailView lead={detail} members={members} groups={groups} today={todayIso()} />
    </MacWindow>
  );
}

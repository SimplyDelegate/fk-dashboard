import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CallBoardView } from "@/components/crm/call-board";
import { LeadListPage } from "@/components/crm/lead-list-page";
import { LeadWindow } from "@/components/crm/lead-window";
import { ListSkeleton } from "@/components/list-skeleton";
import { LEAD_GROUP_KIND_HINT, leadGroupPath, type LeadGroup } from "@/lib/crm";
import { todayIso } from "@/lib/dates";
import { getCallBoard, getLeadGroup } from "@/lib/leads";

export async function generateMetadata({ params }: PageProps<"/leads/[slug]">): Promise<Metadata> {
  const group = await getLeadGroup((await params).slug);
  return { title: group?.name ?? "Leads" };
}

/**
 * One lead group. The group's kind decides the page: a call board, a
 * mailing list with "Flyer versendet", or a plain lead list.
 */
export default async function LeadGroupPage({ params, searchParams }: PageProps<"/leads/[slug]">) {
  const [{ slug }, search] = await Promise.all([params, searchParams]);
  const group = await getLeadGroup(slug);
  if (!group) notFound();
  const base = leadGroupPath(group);

  if (group.kind === "call") {
    const lead = typeof search.lead === "string" ? search.lead : null;
    return (
      <>
        <Suspense fallback={<ListSkeleton rows={8} />}>
          <CallBoard group={group} base={base} />
        </Suspense>
        {lead ? (
          <Suspense fallback={null}>
            <LeadWindow lead={lead} closeHref={base} returnTo={base} />
          </Suspense>
        ) : null}
      </>
    );
  }

  return (
    <LeadListPage
      base={base}
      mode={group.kind === "mail" ? "mail" : "register"}
      group={group}
      title={group.name}
      eyebrow={`Leads · ${LEAD_GROUP_KIND_HINT[group.kind]}`}
      params={search}
    />
  );
}

async function CallBoard({ group, base }: { group: LeadGroup; base: string }) {
  const { toCall, called } = await getCallBoard(group.id);
  return <CallBoardView title={group.name} toCall={toCall} called={called} today={todayIso()} base={base} />;
}

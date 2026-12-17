import type { Metadata } from "next";
import { Suspense } from "react";
import { CallBoardView } from "@/components/crm/call-board";
import { LeadWindow } from "@/components/crm/lead-window";
import { ListSkeleton } from "@/components/list-skeleton";
import { todayIso } from "@/lib/dates";
import { getCallBoard } from "@/lib/leads";

export const metadata: Metadata = { title: "Anrufe" };

const BASE = "/firmen/anrufe";

export default async function CallsPage({ searchParams }: PageProps<"/firmen/anrufe">) {
  const params = await searchParams;
  const lead = typeof params.lead === "string" ? params.lead : null;

  return (
    <>
      <Suspense fallback={<ListSkeleton rows={8} />}>
        <CallBoard />
      </Suspense>
      {lead ? (
        <Suspense fallback={null}>
          <LeadWindow lead={lead} closeHref={BASE} returnTo={BASE} />
        </Suspense>
      ) : null}
    </>
  );
}

async function CallBoard() {
  const { toCall, called } = await getCallBoard();
  return <CallBoardView toCall={toCall} called={called} today={todayIso()} base={BASE} />;
}

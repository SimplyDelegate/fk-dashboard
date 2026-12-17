import type { Metadata } from "next";
import { LeadListPage } from "@/components/crm/lead-list-page";

export const metadata: Metadata = { title: "Kunden" };

export default async function CompaniesPage({ searchParams }: PageProps<"/firmen">) {
  return <LeadListPage base="/firmen" mode="register" title="Kunden" eyebrow="Alle Firmen aus allen Lead-Gruppen" params={await searchParams} />;
}

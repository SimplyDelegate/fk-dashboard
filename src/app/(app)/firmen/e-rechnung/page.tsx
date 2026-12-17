import type { Metadata } from "next";
import { LeadListPage } from "@/components/crm/lead-list-page";

export const metadata: Metadata = { title: "E-Rechnung" };

/** The e-invoice flyer mailing: its own lead pool, separate from cold calling. */
export default async function EInvoicePage({ searchParams }: PageProps<"/firmen/e-rechnung">) {
  return (
    <LeadListPage
      base="/firmen/e-rechnung"
      mode="mail"
      title="E-Rechnung"
      eyebrow="Flyer-Versand an Handwerksbetriebe. Getrennt von den Anruf-Leads."
      params={await searchParams}
    />
  );
}

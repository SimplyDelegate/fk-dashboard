import { redirect } from "next/navigation";
import { leadGroupPath } from "@/lib/crm";
import { listLeadGroups } from "@/lib/leads";

/** "Leads" itself has no page: it opens the first group. */
export default async function LeadsPage() {
  const [first] = await listLeadGroups();
  redirect(first ? leadGroupPath(first) : "/firmen");
}

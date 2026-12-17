import { redirect } from "next/navigation";

/** Old address from before lead groups; kept so bookmarks keep working. */
export default async function Moved({ searchParams }: PageProps<"/firmen/anrufe">) {
  const lead = (await searchParams).lead;
  redirect(typeof lead === "string" ? `/leads/anrufe?lead=${encodeURIComponent(lead)}` : "/leads/anrufe");
}

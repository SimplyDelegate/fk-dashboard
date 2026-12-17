import { redirect } from "next/navigation";

/** Old address from before lead groups; kept so bookmarks keep working. */
export default async function Moved({ searchParams }: PageProps<"/firmen/e-rechnung">) {
  const lead = (await searchParams).lead;
  redirect(typeof lead === "string" ? `/leads/e-rechnung?lead=${encodeURIComponent(lead)}` : "/leads/e-rechnung");
}

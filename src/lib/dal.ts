import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Member = { id: string; name: string; email: string };

/**
 * Data Access Layer entry point. Verifies the session and that the signed-in
 * Google account is a member. Every page and Server Action goes through here.
 */
export const requireMember = cache(async () => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const email = claimsData?.claims?.email;

  if (!email || typeof email !== "string") {
    redirect("/login");
  }

  // RLS only returns rows to members, so an empty result means "no access".
  const { data: member } = await supabase
    .from("members")
    .select("id, name, email")
    .ilike("email", email)
    .maybeSingle();

  if (!member) {
    redirect("/kein-zugriff");
  }

  return { supabase, member: member satisfies Member };
});

export const getMembers = cache(async (): Promise<Member[]> => {
  const { supabase } = await requireMember();
  const { data, error } = await supabase.from("members").select("id, name, email").order("name");
  if (error) throw error;
  return data;
});

export type CompanyOption = { id: string; name: string };

export async function getCompanyOptions(): Promise<CompanyOption[]> {
  const { supabase } = await requireMember();
  const { data, error } = await supabase
    .from("companies")
    .select("id, name")
    .neq("status", "inactive")
    .order("name");
  if (error) throw error;
  return data;
}

export type ProjectOption = { id: string; name: string | null; company_id: string | null };

export async function getProjectOptions(): Promise<ProjectOption[]> {
  const { supabase } = await requireMember();
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, company_id")
    .order("name");
  if (error) throw error;
  return data;
}

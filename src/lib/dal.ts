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

export type Task = {
  id: string;
  title: string;
  project_id: string | null;
  owner_id: string | null;
  due_on: string | null;
  done_at: string | null;
  project: { id: string; name: string | null; company: { name: string } | null } | null;
  owner: { name: string } | null;
};

const TASK_COLUMNS =
  "id, title, project_id, owner_id, due_on, done_at, project:projects(id, name, company:companies(name)), owner:members(name)";

/** Open tasks first by due date (undated last); done tasks most recent first. */
export async function getTasks({
  done,
  projectId,
  ownerId,
  limit,
}: {
  done: boolean;
  projectId?: string;
  ownerId?: string;
  limit?: number;
}): Promise<Task[]> {
  const { supabase } = await requireMember();
  let query = supabase.from("tasks").select(TASK_COLUMNS);
  query = done ? query.not("done_at", "is", null) : query.is("done_at", null);
  if (projectId) query = query.eq("project_id", projectId);
  if (ownerId) query = query.eq("owner_id", ownerId);
  query = done
    ? query.order("done_at", { ascending: false })
    : query.order("due_on", { ascending: true, nullsFirst: false }).order("created_at", { ascending: true });
  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export type TaskProjectOption = { id: string; label: string };

/** Projects a task can be assigned to: everything not done, labelled with its company. */
export async function getTaskProjectOptions(): Promise<TaskProjectOption[]> {
  const { supabase } = await requireMember();
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, company:companies(name)")
    .neq("status", "done")
    .order("name");
  if (error) throw error;
  return data
    .map((p) => ({ id: p.id, label: [p.name ?? "Ohne Titel", p.company?.name].filter(Boolean).join(" · ") }))
    .sort((a, b) => a.label.localeCompare(b.label, "de"));
}

export type Deadline = {
  id: string;
  title: string;
  due_on: string;
  /** HH:MM:SS from Postgres, or null for "all day". */
  due_time: string | null;
  owner_id: string | null;
  owner: { name: string } | null;
};

/** Open deadlines, soonest first (overdue ones lead); all-day entries before timed ones on the same day. */
export async function getOpenDeadlines(): Promise<Deadline[]> {
  const { supabase } = await requireMember();
  const { data, error } = await supabase
    .from("deadlines")
    .select("id, title, due_on, due_time, owner_id, owner:members(name)")
    .is("done_at", null)
    .order("due_on", { ascending: true })
    .order("due_time", { ascending: true, nullsFirst: true })
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data;
}

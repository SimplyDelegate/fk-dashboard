import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardView, type WorkItem } from "@/components/dashboard-view";
import { DeadlineBoard } from "@/components/deadline-board";
import { getMembers, getOpenDeadlines, requireMember } from "@/lib/dal";
import { projectTitle } from "@/lib/labels";
import { addDays, monthInfo, monthKeyOf, remainingDays, todayIso } from "@/lib/dates";

export const metadata: Metadata = { title: "Übersicht" };

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}


async function Dashboard() {
  const { supabase } = await requireMember();

  const today = todayIso();
  const month = monthInfo(monthKeyOf(today), today);
  const remaining = remainingDays(today);
  const horizon = addDays(today, 7);
  // Started first so it runs in parallel with the KPI queries below.
  const deadlineData = Promise.all([getOpenDeadlines(), getMembers()]);

  const [settings, payments, newCustomers, focusCompanies, focusProjects, dueCompanies, dueProjects, dueTasks] =
    await Promise.all([
      supabase.from("settings").select("monthly_revenue_goal_cents").eq("id", 1).single(),
      supabase.from("payments").select("amount_cents").gte("paid_on", month.start).lte("paid_on", month.end),
      supabase
        .from("companies")
        .select("id", { count: "exact", head: true })
        .gte("customer_since", month.start)
        .lte("customer_since", month.end),
      supabase
        .from("companies")
        .select("id, name, status, next_step, next_step_due, owner:members(name)")
        .eq("is_focus", true),
      supabase
        .from("projects")
        .select("id, name, next_step, next_step_due, company:companies(name), owner:members(name)")
        .eq("is_focus", true),
      supabase
        .from("companies")
        .select("id, name, next_step, next_step_due, owner:members(name)")
        .eq("is_focus", false)
        .neq("status", "inactive")
        .lte("next_step_due", horizon),
      supabase
        .from("projects")
        .select("id, name, next_step, next_step_due, company:companies(name), owner:members(name)")
        .eq("is_focus", false)
        .neq("status", "done")
        .lte("next_step_due", horizon),
      supabase
        .from("tasks")
        .select("id, title, due_on, project:projects(id, name), owner:members(name)")
        .is("done_at", null)
        .lte("due_on", horizon),
    ]);

  const [deadlines, members] = await deadlineData;

  for (const result of [settings, payments, newCustomers, focusCompanies, focusProjects, dueCompanies, dueProjects, dueTasks]) {
    if (result.error) throw result.error;
  }

  const goal = settings.data?.monthly_revenue_goal_cents ?? 0;
  const revenue = (payments.data ?? []).reduce((sum, p) => sum + p.amount_cents, 0);

  const byDue = (a: WorkItem, b: WorkItem) => (a.due ?? "9999").localeCompare(b.due ?? "9999");

  const focusItems: WorkItem[] = [
    ...(focusCompanies.data ?? []).map((c) => ({
      key: `c-${c.id}`,
      href: `/firmen/${c.id}`,
      kind: "Firma" as const,
      title: c.name,
      context: c.status === "lead" ? "Lead" : null,
      nextStep: c.next_step,
      due: c.next_step_due,
      owner: c.owner?.name ?? null,
      isFocus: true,
    })),
    ...(focusProjects.data ?? []).map((p) => ({
      key: `p-${p.id}`,
      href: `/projekte/${p.id}`,
      kind: "Projekt" as const,
      title: projectTitle(p.name),
      context: p.company?.name ?? null,
      nextStep: p.next_step,
      due: p.next_step_due,
      owner: p.owner?.name ?? null,
      isFocus: true,
    })),
  ].sort(byDue);

  const dueItems: WorkItem[] = [
    ...(dueCompanies.data ?? []).map((c) => ({
      key: `c-${c.id}`,
      href: `/firmen/${c.id}`,
      kind: "Firma" as const,
      title: c.name,
      context: null,
      nextStep: c.next_step,
      due: c.next_step_due,
      owner: c.owner?.name ?? null,
      isFocus: false,
    })),
    ...(dueProjects.data ?? []).map((p) => ({
      key: `p-${p.id}`,
      href: `/projekte/${p.id}`,
      kind: "Projekt" as const,
      title: projectTitle(p.name),
      context: p.company?.name ?? null,
      nextStep: p.next_step,
      due: p.next_step_due,
      owner: p.owner?.name ?? null,
      isFocus: false,
    })),
    ...(dueTasks.data ?? []).map((t) => ({
      key: `t-${t.id}`,
      href: t.project ? `/projekte/${t.project.id}` : "/aufgaben",
      kind: "Aufgabe" as const,
      title: t.title,
      context: t.project ? projectTitle(t.project.name) : null,
      nextStep: null,
      due: t.due_on,
      owner: t.owner?.name ?? null,
      isFocus: false,
    })),
  ].sort(byDue);

  return (
    <DashboardView
      today={today}
      monthLabel={month.label}
      daysInMonth={month.daysInMonth}
      dayOfMonth={month.today ?? 1}
      revenue={revenue}
      goal={goal}
      newCustomers={newCustomers.count ?? 0}
      remaining={remaining}
      focusItems={focusItems}
      dueItems={dueItems}
      deadlines={<DeadlineBoard deadlines={deadlines} today={today} members={members} />}
    />
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy="true" aria-label="Übersicht lädt" className="space-y-16">
      <div className="h-14 animate-pulse border-b border-ink bg-line/30" />
      <div className="grid gap-8 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-32 animate-pulse bg-line/30" />
        ))}
      </div>
      <div className="h-6 animate-pulse bg-line/30" />
    </div>
  );
}

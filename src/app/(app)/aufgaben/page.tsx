import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterTabs } from "@/components/filter-tabs";
import { ListSkeleton } from "@/components/list-skeleton";
import { PageHeader } from "@/components/page-header";
import { TaskComposer } from "@/components/task-composer";
import { TaskItem } from "@/components/task-item";
import { getMembers, getTaskProjectOptions, getTasks, requireMember, type Task } from "@/lib/dal";
import { todayIso } from "@/lib/dates";
import { projectTitle } from "@/lib/labels";

export const metadata: Metadata = { title: "Aufgaben" };

const FILTERS = [
  { value: "offen", label: "Alle offenen" },
  { value: "meine", label: "Meine" },
  { value: "erledigt", label: "Erledigt" },
] as const;

const UUID = /^[0-9a-f-]{36}$/i;

export default function TasksPage({ searchParams }: PageProps<"/aufgaben">) {
  return (
    <>
      <PageHeader title="Aufgaben" eyebrow="Was zu tun ist" />
      <Suspense fallback={<ListSkeleton rows={6} />}>
        <TaskBoard searchParams={searchParams} />
      </Suspense>
    </>
  );
}

type Group = { key: string; title: string; context: string | null; href: string | null; tasks: Task[] };

/** Groups by project in the order the tasks arrive (most urgent first); tasks without project last. */
function groupByProject(tasks: Task[]): Group[] {
  const groups = new Map<string, Group>();
  for (const task of tasks) {
    const key = task.project?.id ?? "none";
    let group = groups.get(key);
    if (!group) {
      group = task.project
        ? {
            key,
            title: projectTitle(task.project.name),
            context: task.project.company?.name ?? null,
            href: `/projekte/${task.project.id}`,
            tasks: [],
          }
        : { key, title: "Ohne Projekt", context: null, href: null, tasks: [] };
      groups.set(key, group);
    }
    group.tasks.push(task);
  }
  const list = [...groups.values()];
  return [...list.filter((g) => g.key !== "none"), ...list.filter((g) => g.key === "none")];
}

async function TaskBoard({ searchParams }: { searchParams: PageProps<"/aufgaben">["searchParams"] }) {
  const { member } = await requireMember();
  const { filter: rawFilter, projekt } = await searchParams;
  const filter = FILTERS.find((f) => f.value === rawFilter) ?? FILTERS[0];
  const projectId = typeof projekt === "string" && UUID.test(projekt) ? projekt : undefined;
  const today = todayIso();

  const [tasks, projects, members] = await Promise.all([
    getTasks({
      done: filter.value === "erledigt",
      ownerId: filter.value === "meine" ? member.id : undefined,
      projectId,
      limit: filter.value === "erledigt" ? 100 : undefined,
    }),
    getTaskProjectOptions(),
    getMembers(),
  ]);

  const groups = groupByProject(tasks);
  const hrefFor = (value: string) => {
    const params = new URLSearchParams();
    if (value !== "offen") params.set("filter", value);
    if (projectId) params.set("projekt", projectId);
    const query = params.toString();
    return query ? `/aufgaben?${query}` : "/aufgaben";
  };

  return (
    <>
      <div className="mt-8">
        <TaskComposer
          projects={projects}
          members={members}
          defaultOwnerId={member.id}
          fixedProjectId={projectId}
        />
      </div>

      <FilterTabs
        label="Aufgaben filtern"
        current={filter.value}
        items={FILTERS.map((f) => ({ value: f.value, label: f.label, href: hrefFor(f.value) }))}
      />
      {projectId ? (
        <p className="mt-3 text-sm text-ink-soft">
          Gefiltert auf ein Projekt.{" "}
          <Link href={filter.value === "offen" ? "/aufgaben" : `/aufgaben?filter=${filter.value}`} className="link">
            Alle Projekte zeigen
          </Link>
        </p>
      ) : null}

      {tasks.length === 0 ? (
        <p className="mt-10 text-ink-soft">
          {filter.value === "erledigt" ? "Noch nichts erledigt." : "Keine offenen Aufgaben. Oben eintragen, Enter drücken."}
        </p>
      ) : (
        <div className="mt-10 space-y-12">
          {groups.map((group) => (
            <section key={group.key} aria-labelledby={`grp-${group.key}`}>
              <div className="flex items-baseline justify-between gap-4 border-b border-ink pb-2">
                <h2 id={`grp-${group.key}`} className="font-display text-2xl leading-tight">
                  {group.href ? (
                    <Link href={group.href} className="hover:underline">{group.title}</Link>
                  ) : (
                    <span className="text-ink-soft">{group.title}</span>
                  )}
                  {group.context ? <span className="ml-3 font-sans text-sm text-muted">{group.context}</span> : null}
                </h2>
                <p className="text-sm text-muted tabular">{group.tasks.length}</p>
              </div>
              <ul className="divide-y divide-line">
                {group.tasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    today={today}
                    projects={projects}
                    members={members}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

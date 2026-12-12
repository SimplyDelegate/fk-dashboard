import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { deleteProject } from "@/app/actions/projects";
import { DeleteButton } from "@/components/delete-button";
import { ListSkeleton } from "@/components/list-skeleton";
import { ProjectForm } from "@/components/project-form";
import { getCompanyOptions, getMembers, requireMember } from "@/lib/dal";
import { PROJECT_STATUS_LABEL } from "@/lib/labels";

export const metadata: Metadata = { title: "Projekt" };

const UUID = /^[0-9a-f-]{36}$/i;

export default function ProjectPage({ params }: PageProps<"/projekte/[id]">) {
  return (
    <div className="max-w-3xl">
      <Suspense fallback={<ListSkeleton rows={6} />}>
        <ProjectDetail params={params} />
      </Suspense>
    </div>
  );
}

async function ProjectDetail({ params }: { params: PageProps<"/projekte/[id]">["params"] }) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();

  const { supabase, member } = await requireMember();
  const [project, members, companies] = await Promise.all([
    supabase
      .from("projects")
      .select("id, name, company_id, status, owner_id, deadline, next_step, next_step_due, is_focus, value_cents, company:companies(name, status)")
      .eq("id", id)
      .maybeSingle(),
    getMembers(),
    getCompanyOptions(),
  ]);

  if (project.error) throw project.error;
  if (!project.data) notFound();

  const { company, ...values } = project.data;
  // Keep the current company selectable even if it has become inactive.
  const companyOptions =
    company && values.company_id && !companies.some((c) => c.id === values.company_id)
      ? [...companies, { id: values.company_id, name: company.name }]
      : companies;

  return (
    <>
      <div className="border-b border-ink pb-4">
        <p className="eyebrow">
          <Link href="/projekte" className="hover:text-ink">Projekte</Link>
          {company && values.company_id ? (
            <>
              {" / "}
              <Link href={`/firmen/${values.company_id}`} className="hover:text-ink">{company.name}</Link>
            </>
          ) : null}
          {" / "}
          {PROJECT_STATUS_LABEL[values.status]}
        </p>
      </div>
      <div className="mt-8">
        <ProjectForm project={values} companies={companyOptions} members={members} defaultOwnerId={member.id} />
      </div>
      <div className="mt-14 border-t border-line pt-6">
        <DeleteButton id={values.id} action={deleteProject} label="Projekt löschen" />
      </div>
    </>
  );
}

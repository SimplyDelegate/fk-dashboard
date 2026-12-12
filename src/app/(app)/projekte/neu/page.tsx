import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ListSkeleton } from "@/components/list-skeleton";
import { PageHeader } from "@/components/page-header";
import { ProjectForm } from "@/components/project-form";
import { getCompanyOptions, getMembers, requireMember } from "@/lib/dal";

export const metadata: Metadata = { title: "Neues Projekt" };

export default function NewProjectPage({ searchParams }: PageProps<"/projekte/neu">) {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Neues Projekt" eyebrow="Projekte" />
      <div className="mt-10">
        <Suspense fallback={<ListSkeleton rows={4} />}>
          <NewProject searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function NewProject({ searchParams }: { searchParams: PageProps<"/projekte/neu">["searchParams"] }) {
  const [{ member }, members, companies, { firma }] = await Promise.all([
    requireMember(),
    getMembers(),
    getCompanyOptions(),
    searchParams,
  ]);

  if (companies.length === 0) {
    return (
      <p className="text-ink-soft">
        Ein Projekt gehört immer zu einer Firma.{" "}
        <Link href="/firmen/neu" className="link">Zuerst eine Firma anlegen</Link>
      </p>
    );
  }

  const defaultCompanyId = typeof firma === "string" && companies.some((c) => c.id === firma) ? firma : undefined;

  return (
    <ProjectForm
      companies={companies}
      members={members}
      defaultOwnerId={member.id}
      defaultCompanyId={defaultCompanyId}
    />
  );
}

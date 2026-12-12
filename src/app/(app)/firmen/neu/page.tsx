import type { Metadata } from "next";
import { Suspense } from "react";
import { CompanyForm } from "@/components/company-form";
import { ListSkeleton } from "@/components/list-skeleton";
import { PageHeader } from "@/components/page-header";
import { getMembers, requireMember } from "@/lib/dal";

export const metadata: Metadata = { title: "Neue Firma" };

export default function NewCompanyPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Neue Firma" eyebrow="Firmen" />
      <div className="mt-10">
        <Suspense fallback={<ListSkeleton rows={4} />}>
          <NewCompany />
        </Suspense>
      </div>
    </div>
  );
}

async function NewCompany() {
  const [{ member }, members] = await Promise.all([requireMember(), getMembers()]);
  return <CompanyForm members={members} defaultOwnerId={member.id} />;
}

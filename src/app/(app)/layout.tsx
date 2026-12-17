import { Suspense } from "react";
import { AppShell, UserBadge } from "@/components/app-shell";
import { requireMember } from "@/lib/dal";
import { signOut } from "@/app/actions/auth";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      user={
        <Suspense fallback={<span className="block h-7" />}>
          <UserMenu />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}

async function UserMenu() {
  const { member } = await requireMember();
  return <UserBadge name={member.name} signOut={signOut} />;
}

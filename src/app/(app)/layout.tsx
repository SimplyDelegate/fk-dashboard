import Link from "next/link";
import { Suspense } from "react";
import { MainNav, NavLinks } from "@/components/main-nav";
import { requireMember } from "@/lib/dal";
import { signOut } from "@/app/actions/auth";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#inhalt" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-sheet focus:px-3 focus:py-2">
        Zum Inhalt springen
      </a>
      <header className="border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:sticky supports-[backdrop-filter]:top-0 supports-[backdrop-filter]:z-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-3 sm:px-8">
          <Link href="/" className="font-display text-2xl leading-none tracking-tight">
            Fuchs <span className="text-signal">&amp;</span> Kien
          </Link>
          <div className="order-3 w-full sm:order-none sm:w-auto sm:flex-1">
            <Suspense fallback={<NavLinks pathname={null} />}>
              <MainNav />
            </Suspense>
          </div>
          <Suspense fallback={<span className="h-5 w-24" />}>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <main id="inhalt" className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
        {children}
      </main>
    </div>
  );
}

async function UserMenu() {
  const { member } = await requireMember();
  return (
    <form action={signOut} className="flex items-center gap-3 text-sm">
      <span className="text-ink-soft">{member.name}</span>
      <button type="submit" className="link text-muted hover:text-ink">
        Abmelden
      </button>
    </form>
  );
}

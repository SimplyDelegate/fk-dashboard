import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { listLeadGroups } from "@/lib/leads";
import { MainNav, NavLinks } from "./main-nav";

/**
 * Window layout of a macOS app: a floating translucent sidebar on the left,
 * content on the right. Below `lg` the sidebar becomes a top bar.
 */
export function AppShell({ user, children }: { user: ReactNode; children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        href="#inhalt"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-paper focus:px-3 focus:py-2 focus:shadow-panel"
      >
        Zum Inhalt springen
      </a>

      <aside className="hidden lg:block">
        <div className="glass sticky top-2 m-2 flex h-[calc(100dvh-1rem)] flex-col rounded-[1.125rem] p-3 shadow-panel">
          <Brand />
          <div className="mt-5 flex-1">
            <Suspense fallback={<NavLinks pathname={null} variant="sidebar" groups={[]} />}>
              <Nav variant="sidebar" />
            </Suspense>
          </div>
          <div className="border-t border-line pt-3">{user}</div>
        </div>
      </aside>

      <header className="glass sticky top-0 z-20 border-b border-line lg:hidden">
        <div className="flex items-center justify-between gap-4 px-4 pt-3">
          <Brand />
          {user}
        </div>
        <div className="px-2 py-2">
          <Suspense fallback={<NavLinks pathname={null} variant="bar" groups={[]} />}>
            <Nav variant="bar" />
          </Suspense>
        </div>
      </header>

      <main id="inhalt" className="mx-auto w-full max-w-[90rem] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        {children}
      </main>
    </div>
  );
}

async function Nav({ variant }: { variant: "sidebar" | "bar" }) {
  const groups = await listLeadGroups();
  return <MainNav variant={variant} groups={groups} />;
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2 px-1.5 text-[0.9375rem] font-semibold tracking-tight">
      <span
        aria-hidden="true"
        className="grid size-6 place-items-center rounded-[7px] bg-gradient-to-b from-[#9a1030] to-[#800020] text-[0.6875rem] font-bold text-white shadow-control"
      >
        F&amp;K
      </span>
      Fuchs &amp; Kien
    </Link>
  );
}

/** Signed-in person with sign-out, rendered inside the shell. */
export function UserBadge({ name, signOut }: { name: string; signOut: () => Promise<void> }) {
  return (
    <form action={signOut} className="flex items-center gap-2.5 px-1">
      <span
        aria-hidden="true"
        className="grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#a1a1a6] to-[#7c7c80] text-xs font-semibold text-white"
      >
        {name.slice(0, 1).toUpperCase()}
      </span>
      <span className="min-w-0 flex-1 truncate text-[0.8125rem] font-medium">{name}</span>
      <button type="submit" className="text-[0.8125rem] text-muted transition-colors hover:text-ink">
        Abmelden
      </button>
    </form>
  );
}

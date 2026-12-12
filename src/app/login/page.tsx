import type { Metadata } from "next";
import { Suspense } from "react";
import { signInWithGoogle } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Anmelden" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-sm">
        <p className="eyebrow">Internes Dashboard</p>
        <h1 className="mt-3 font-display text-6xl leading-[0.9] tracking-tight">
          Fuchs <span className="text-signal">&amp;</span>
          <br />
          Kien
        </h1>
        <form action={signInWithGoogle} className="mt-10">
          <button type="submit" className="btn-primary w-full py-3">
            Mit Google anmelden
          </button>
        </form>
        <Suspense fallback={null}>
          <LoginError searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function LoginError({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { fehler } = await searchParams;
  if (!fehler) return null;
  return (
    <p role="alert" className="mt-4 text-sm text-signal">
      Die Anmeldung hat nicht geklappt. Bitte noch einmal versuchen.
    </p>
  );
}

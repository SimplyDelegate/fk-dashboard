import type { Metadata } from "next";
import { signOut } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Kein Zugriff" };

export default function NoAccessPage() {
  return (
    <main className="grid min-h-dvh place-items-center px-6">
      <div className="w-full max-w-md">
        <p className="eyebrow">Kein Zugriff</p>
        <h1 className="mt-3 font-display text-5xl leading-none tracking-tight">Dieses Konto ist nicht freigeschaltet.</h1>
        <p className="mt-5 text-ink-soft">
          Das Dashboard ist nur für das Team von Fuchs &amp; Kien. Melde dich mit deinem Firmenkonto an oder lass dein Konto freischalten.
        </p>
        <form action={signOut} className="mt-8">
          <button type="submit" className="btn-quiet">Mit anderem Konto anmelden</button>
        </form>
      </div>
    </main>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({
  title,
  eyebrow,
  action,
  children,
}: {
  title: string;
  eyebrow?: string;
  action?: { href: string; label: string };
  /** Extra toolbar controls, placed before the primary action. */
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0">
        <h1 className="font-display text-[1.75rem] leading-tight">{title}</h1>
        {eyebrow ? <p className="mt-0.5 text-[0.8125rem] text-muted">{eyebrow}</p> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        {action ? (
          <Link href={action.href} className="btn-primary">
            <PlusIcon />
            {action.label}
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function PlusIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M8 3v10M3 8h10" />
    </svg>
  );
}

import type { ReactNode } from "react";

/** A titled group of rows, like a section in macOS System Settings. */
export function InspectorGroup({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-1.5">
      <div className="flex items-baseline justify-between px-1">
        <h3 className="eyebrow">{title}</h3>
        {action}
      </div>
      <div className="group-box divide-y divide-line/80">{children}</div>
    </section>
  );
}

/** Label on the left, control on the right. */
export function InspectorRow({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3 px-3 py-1.5">
      <label htmlFor={htmlFor} className="text-right text-[0.8125rem] text-ink-soft">
        {label}
      </label>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Borderless field that blends into the grouped row until it is focused. */
export const rowInput =
  "w-full rounded-md bg-transparent px-2 py-1 text-[0.875rem] text-ink placeholder:text-muted/80 hover:bg-paper focus:bg-paper focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_45%,transparent)] focus:outline-none";

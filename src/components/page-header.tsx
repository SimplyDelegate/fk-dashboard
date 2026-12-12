import Link from "next/link";

export function PageHeader({
  title,
  eyebrow,
  action,
}: {
  title: string;
  eyebrow?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-4">
      <div>
        {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
        <h1 className="font-display text-5xl leading-none tracking-tight">{title}</h1>
      </div>
      {action ? (
        <Link href={action.href} className="btn-primary">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}

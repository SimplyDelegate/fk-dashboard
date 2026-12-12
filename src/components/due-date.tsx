import { formatDue } from "@/lib/dates";

export function DueDate({ due, today }: { due: string | null; today: string }) {
  if (!due) return <span className="text-muted">–</span>;
  const overdue = due < today;
  return (
    <time
      dateTime={due}
      className={`tabular whitespace-nowrap ${overdue ? "font-medium text-signal" : due === today ? "font-medium text-ink" : "text-ink-soft"}`}
    >
      {overdue ? "überfällig · " : ""}
      {formatDue(due, today)}
    </time>
  );
}

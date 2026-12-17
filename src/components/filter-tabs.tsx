import Link from "next/link";

/** Scope bar in the style of a macOS segmented control. */
export function FilterTabs({
  items,
  current,
  label,
}: {
  items: { value: string; label: string; href: string; count?: number }[];
  current: string;
  label: string;
}) {
  return (
    <nav aria-label={label} className="mt-5 overflow-x-auto">
      <ul className="inline-flex gap-0.5 rounded-full bg-well p-0.5">
        {items.map((item) => {
          const active = item.value === current;
          return (
            <li key={item.value}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.8125rem] whitespace-nowrap transition-colors ${
                  active ? "bg-paper font-medium text-ink shadow-control" : "text-ink-soft hover:text-ink"
                }`}
              >
                {item.label}
                {item.count !== undefined ? (
                  <span className={`tabular text-xs ${active ? "text-muted" : "text-muted/80"}`}>{item.count}</span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

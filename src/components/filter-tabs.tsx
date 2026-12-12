import Link from "next/link";

export function FilterTabs({
  items,
  current,
  label,
}: {
  items: { value: string; label: string; href: string }[];
  current: string;
  label: string;
}) {
  return (
    <nav aria-label={label} className="mt-6">
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => {
          const active = item.value === current;
          return (
            <li key={item.value}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-block border px-3 py-1.5 text-sm transition-colors ${
                  active ? "border-ink bg-ink text-sheet" : "border-line text-ink-soft hover:border-ink"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * One tick per day of the month: past days filled, today highlighted,
 * remaining days in a quiet grey. The signature element of the dashboard.
 */
export function MonthTicks({ daysInMonth, today }: { daysInMonth: number; today: number }) {
  return (
    <div
      role="img"
      aria-label={`Tag ${today} von ${daysInMonth}`}
      className="grid gap-[3px]"
      style={{ gridTemplateColumns: `repeat(${daysInMonth}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: daysInMonth }, (_, i) => {
        const day = i + 1;
        const tone =
          day < today ? "bg-ink-soft/30" : day === today ? "bg-accent" : "bg-well";
        return <span key={day} className={`h-5 rounded-[4px] ${tone} ${day === today ? "ring-2 ring-accent/30" : ""}`} />;
      })}
    </div>
  );
}

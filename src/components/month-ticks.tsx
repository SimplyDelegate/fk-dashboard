/**
 * One tick per day of the month: past days in ink, today in signal colour,
 * remaining days as outlines. The signature element of the dashboard.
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
          day < today ? "bg-ink" : day === today ? "bg-signal" : "border border-line bg-transparent";
        return <span key={day} className={`h-6 ${tone}`} />;
      })}
    </div>
  );
}

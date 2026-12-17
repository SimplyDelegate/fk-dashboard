/** All business dates are handled as ISO strings (YYYY-MM-DD) in Europe/Berlin. */
export const TIME_ZONE = "Europe/Berlin";

const isoFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function todayIso(now: Date = new Date()): string {
  return isoFormatter.format(now);
}

function parseIso(iso: string): { year: number; month: number; day: number } {
  const [year, month, day] = iso.split("-").map(Number);
  return { year, month, day };
}

function toIso(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function addDays(iso: string, days: number): string {
  const { year, month, day } = parseIso(iso);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return toIso(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

export type MonthInfo = {
  /** YYYY-MM */
  key: string;
  start: string;
  end: string;
  daysInMonth: number;
  /** Day of month for today, or null if the month is not the current one. */
  today: number | null;
  label: string;
};

export function monthInfo(monthKey: string, today: string): MonthInfo {
  const [year, month] = monthKey.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const t = parseIso(today);
  const isCurrent = t.year === year && t.month === month;
  const label = new Intl.DateTimeFormat("de-DE", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));

  return {
    key: monthKey,
    start: toIso(year, month, 1),
    end: toIso(year, month, daysInMonth),
    daysInMonth,
    today: isCurrent ? t.day : null,
    label,
  };
}

export function monthKeyOf(iso: string): string {
  return iso.slice(0, 7);
}

export function shiftMonth(monthKey: string, delta: number): string {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function isMonthKey(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

/**
 * Remaining days in the month after today, and remaining workdays (Mon–Fri)
 * including today. Public holidays are not considered.
 */
export function remainingDays(today: string): { days: number; workdays: number } {
  const { year, month, day } = parseIso(today);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  let workdays = 0;
  for (let d = day; d <= daysInMonth; d++) {
    const weekday = new Date(Date.UTC(year, month - 1, d)).getUTCDay();
    if (weekday !== 0 && weekday !== 6) workdays++;
  }
  return { days: daysInMonth - day, workdays };
}

const longDate = new Intl.DateTimeFormat("de-DE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

const shortDate = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "UTC",
});

function isoToUtcDate(iso: string): Date {
  const { year, month, day } = parseIso(iso);
  return new Date(Date.UTC(year, month - 1, day));
}

export function formatLongDate(iso: string): string {
  return longDate.format(isoToUtcDate(iso));
}

export function formatShortDate(iso: string): string {
  return shortDate.format(isoToUtcDate(iso));
}

/** Human label for a due date relative to today. */
export function formatDue(due: string, today: string): string {
  if (due === today) return "heute";
  if (due === addDays(today, 1)) return "morgen";
  if (due === addDays(today, -1)) return "gestern";
  return formatShortDate(due);
}

const fullDate = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(iso: string): string {
  return fullDate.format(isoToUtcDate(iso));
}

/** Whole calendar days from `from` to `to` (negative when `to` lies in the past). */
export function daysBetween(from: string, to: string): number {
  return Math.round((isoToUtcDate(to).getTime() - isoToUtcDate(from).getTime()) / 86_400_000);
}

const weekdayDate = new Intl.DateTimeFormat("de-DE", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const weekdayDateWithYear = new Intl.DateTimeFormat("de-DE", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "Mi., 24. Dez." – the year is only shown when it differs from today's. */
export function formatWeekdayDate(iso: string, today: string): string {
  const formatter = iso.slice(0, 4) === today.slice(0, 4) ? weekdayDate : weekdayDateWithYear;
  return formatter.format(isoToUtcDate(iso));
}

const dayOfTimestamp = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const timeOfTimestamp = new Intl.DateTimeFormat("de-DE", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
});

/** Calendar day (YYYY-MM-DD, Berlin) of a timestamp from the database. */
export function dayOf(timestamp: string): string {
  return dayOfTimestamp.format(new Date(timestamp));
}

/** "14:05" in Berlin time. */
export function formatTime(timestamp: string): string {
  return timeOfTimestamp.format(new Date(timestamp));
}

/** "heute", "gestern", "vor 5 Tagen", "vor 3 Wochen", "vor 4 Monaten". */
export function formatAgo(timestamp: string, today: string): string {
  const days = daysBetween(dayOf(timestamp), today);
  if (days <= 0) return "heute";
  if (days === 1) return "gestern";
  if (days < 14) return `vor ${days} Tagen`;
  if (days < 60) return `vor ${Math.round(days / 7)} Wochen`;
  const months = Math.round(days / 30);
  return months < 12 ? `vor ${months} Monaten` : `vor über ${Math.floor(months / 12)} Jahr${months >= 24 ? "en" : ""}`;
}

/** Day heading in a history list: "Heute", "Gestern" or "Mo., 14. Dez.". */
export function formatDayHeading(day: string, today: string): string {
  if (day === today) return "Heute";
  if (day === addDays(today, -1)) return "Gestern";
  return formatWeekdayDate(day, today);
}

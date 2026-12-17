import type { Database } from "@/lib/supabase/database.types";
import { addDays } from "@/lib/dates";

export type LeadStage = Database["public"]["Enums"]["lead_stage"];
export type NextStepKind = Database["public"]["Enums"]["next_step_kind"];
export type ActivityKind = Database["public"]["Enums"]["activity_kind"];
export type CallOutcome = Database["public"]["Enums"]["call_outcome"];
export type Priority = "A" | "B" | "C";

/** Stages in pipeline order. "won" and "lost" are the two possible ends. */
export const LEAD_STAGES: LeadStage[] = ["new", "contacted", "meeting", "proposal", "won", "lost"];
export const OPEN_STAGES: LeadStage[] = ["new", "contacted", "meeting", "proposal"];

export const LEAD_STAGE_LABEL: Record<LeadStage, string> = {
  new: "Neu",
  contacted: "Kontaktiert",
  meeting: "Termin",
  proposal: "Angebot",
  won: "Gewonnen",
  lost: "Verloren",
};

export const NEXT_STEP_KIND_LABEL: Record<NextStepKind, string> = {
  call: "Anruf",
  email: "E-Mail",
  meeting: "Treffen",
  other: "Sonstiges",
};

export const ACTIVITY_KIND_LABEL: Record<ActivityKind, string> = {
  note: "Notiz",
  call: "Anruf",
  email: "E-Mail",
  letter: "Brief",
  meeting: "Treffen",
  stage_change: "Stufe geändert",
};

/** Kinds a person can log by hand; stage changes are written by the database. */
export const LOGGABLE_KINDS: Exclude<ActivityKind, "stage_change" | "call">[] = ["note", "email", "letter", "meeting"];

export const CALL_OUTCOMES: CallOutcome[] = ["reached", "no_answer", "callback", "not_interested"];

export const CALL_OUTCOME_LABEL: Record<CallOutcome, string> = {
  reached: "Erreicht",
  no_answer: "Nicht erreicht",
  callback: "Rückruf vereinbart",
  not_interested: "Kein Interesse",
};

export const PRIORITIES: Priority[] = ["A", "B", "C"];

export const PRIORITY_LABEL: Record<Priority, string> = {
  A: "A – starke Größenindizien",
  B: "B – Geschäftsführung belegt",
  C: "C – vorher prüfen",
};

/** A lead in an active stage without any contact for this long counts as neglected. */
export const STALE_AFTER_DAYS = 21;

/** After this many unanswered calls a lead is flagged on the call list. */
export const MAX_CALL_ATTEMPTS = 3;

/** Days until the next try after nobody picked up. */
export const RETRY_AFTER_WORKDAYS = 2;

export function isLeadStage(value: unknown): value is LeadStage {
  return typeof value === "string" && value in LEAD_STAGE_LABEL;
}

export function isNextStepKind(value: unknown): value is NextStepKind {
  return typeof value === "string" && value in NEXT_STEP_KIND_LABEL;
}

export function isCallOutcome(value: unknown): value is CallOutcome {
  return typeof value === "string" && value in CALL_OUTCOME_LABEL;
}

export function isPriority(value: unknown): value is Priority {
  return value === "A" || value === "B" || value === "C";
}

export function isLoggableKind(value: unknown): value is (typeof LOGGABLE_KINDS)[number] {
  return typeof value === "string" && (LOGGABLE_KINDS as string[]).includes(value);
}

/** Adds working days (Mon–Fri) to an ISO date. Public holidays are not considered. */
export function addWorkdays(iso: string, workdays: number): string {
  let date = iso;
  let left = workdays;
  while (left > 0) {
    date = addDays(date, 1);
    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
    if (weekday !== 0 && weekday !== 6) left--;
  }
  return date;
}

/** "tel:" link from a phone number as people type it ("0421 / 12 34-5"). */
export function telHref(phone: string): string {
  const trimmed = phone.trim();
  const plus = trimmed.startsWith("+") ? "+" : "";
  return `tel:${plus}${trimmed.replace(/[^\d]/g, "")}`;
}

/** Website as typed ("firma.de") to a clickable URL. */
export function websiteHref(website: string): string {
  return /^https?:\/\//i.test(website) ? website : `https://${website}`;
}

export function websiteLabel(website: string): string {
  return website.replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");
}

/** Stage-change activities store "old>new". */
export function parseStageChange(body: string | null): { from: LeadStage; to: LeadStage } | null {
  if (!body) return null;
  const [from, to] = body.split(">");
  return isLeadStage(from) && isLeadStage(to) ? { from, to } : null;
}

export type LeadChannel = Database["public"]["Enums"]["lead_channel"];

export const LEAD_CHANNELS: LeadChannel[] = ["phone", "mail"];

/** The two separate lead pools, each with its own area in the app. */
export const LEAD_CHANNEL_LABEL: Record<LeadChannel, string> = {
  phone: "Anruf-Leads",
  mail: "E-Rechnung",
};

export function isLeadChannel(value: unknown): value is LeadChannel {
  return value === "phone" || value === "mail";
}

/** Text of the history entry written when a flyer goes out. */
export const MAILING_NOTE = "Flyer E-Rechnung versendet";

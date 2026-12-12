import type { Database } from "@/lib/supabase/database.types";

export type CompanyStatus = Database["public"]["Enums"]["company_status"];
export type ProjectStatus = Database["public"]["Enums"]["project_status"];

export const COMPANY_STATUS_LABEL: Record<CompanyStatus, string> = {
  lead: "Lead",
  customer: "Kunde",
  inactive: "Inaktiv",
};

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  planned: "Geplant",
  active: "Aktiv",
  waiting: "Wartet auf Kunde",
  done: "Fertig",
};

/** Display name for projects created without a title. */
export function projectTitle(name: string | null): string {
  return name ?? "Ohne Titel";
}

export const COMPANY_STATUSES = Object.keys(COMPANY_STATUS_LABEL) as CompanyStatus[];
export const PROJECT_STATUSES = Object.keys(PROJECT_STATUS_LABEL) as ProjectStatus[];

export function isCompanyStatus(value: unknown): value is CompanyStatus {
  return typeof value === "string" && value in COMPANY_STATUS_LABEL;
}

export function isProjectStatus(value: unknown): value is ProjectStatus {
  return typeof value === "string" && value in PROJECT_STATUS_LABEL;
}

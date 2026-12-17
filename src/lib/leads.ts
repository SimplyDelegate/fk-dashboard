import "server-only";
import { cache } from "react";
import { requireMember } from "@/lib/dal";
import { addDays, todayIso } from "@/lib/dates";
import {
  OPEN_STAGES,
  STALE_AFTER_DAYS,
  isLeadStage,
  isPriority,
  type LeadGroup,
  type ActivityKind,
  type CallOutcome,
  type LeadStage,
  type NextStepKind,
} from "@/lib/crm";
import type { CompanyStatus } from "@/lib/labels";

// ---------------------------------------------------------------------------
// Views (the tabs above the list)
// ---------------------------------------------------------------------------

/** Tabs of the customer register (/firmen). */
export const REGISTER_VIEWS = [
  { value: "leads", label: "Offene Leads" },
  { value: "heute", label: "Heute dran" },
  { value: "ohne-schritt", label: "Ohne nächsten Schritt" },
  { value: "vernachlaessigt", label: "Vernachlässigt" },
  { value: "kunden", label: "Kunden" },
  { value: "verloren", label: "Verloren" },
  { value: "alle", label: "Alle" },
] as const;

/** Tabs of the e-invoice mailing, mirroring the statuses of the original sheet. */
export const MAIL_VIEWS = [
  { value: "offen", label: "Offen" },
  { value: "versendet", label: "Versendet" },
  { value: "rueckmeldung", label: "Rückmeldung" },
  { value: "kein-interesse", label: "Kein Interesse" },
  { value: "widerspruch", label: "Widerspruch" },
  { value: "alle", label: "Alle" },
] as const;

export type ListMode = "register" | "mail";

export type LeadView = (typeof REGISTER_VIEWS)[number]["value"] | (typeof MAIL_VIEWS)[number]["value"];

export function viewsFor(mode: ListMode): readonly { value: LeadView; label: string }[] {
  return mode === "mail" ? MAIL_VIEWS : REGISTER_VIEWS;
}

const DEFAULT_VIEW: Record<ListMode, LeadView> = { register: "leads", mail: "offen" };

export const LEAD_SORTS = ["name", "prio", "stufe", "faellig", "kontakt", "ort"] as const;
export type LeadSort = (typeof LEAD_SORTS)[number];

export function isLeadSort(value: unknown): value is LeadSort {
  return typeof value === "string" && (LEAD_SORTS as readonly string[]).includes(value);
}

export const PAGE_SIZE = 100;

const UUID = /^[0-9a-f-]{36}$/i;

export type LeadQuery = {
  mode: ListMode;
  view: LeadView;
  q: string | null;
  sort: LeadSort | null;
  dir: "asc" | "desc";
  page: number;
  priority: string | null;
  stage: LeadStage | null;
  industry: string | null;
  /** Group the list is limited to (uuid). */
  group: string | null;
  /** True on a group's own page, where the group is not a filter but the page itself. */
  groupFixed: boolean;
  owner: string | null;
};

/** Reads the list state from the URL. Unknown values fall back to defaults. */
export function parseLeadQuery(
  params: Record<string, string | string[] | undefined>,
  mode: ListMode,
  fixedGroup: string | null = null,
): LeadQuery {
  const one = (key: string) => {
    const value = params[key];
    return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
  };
  const page = Number.parseInt(one("seite") ?? "1", 10);
  const priority = one("prio");
  const stage = one("stufe");
  const owner = one("wer");
  const view = one("ansicht");
  const group = one("gruppe");
  return {
    mode,
    view: viewsFor(mode).some((v) => v.value === view) ? (view as LeadView) : DEFAULT_VIEW[mode],
    q: one("q")?.slice(0, 80) ?? null,
    sort: isLeadSort(one("sort")) ? (one("sort") as LeadSort) : null,
    dir: one("dir") === "desc" ? "desc" : "asc",
    page: Number.isFinite(page) && page > 0 ? page : 1,
    priority: isPriority(priority) ? priority : null,
    stage: isLeadStage(stage) ? stage : null,
    industry: one("gewerk")?.slice(0, 80) ?? null,
    group: fixedGroup ?? (group && UUID.test(group) ? group : null),
    groupFixed: fixedGroup !== null,
    owner: owner && UUID.test(owner) ? owner : null,
  };
}

/** Builds a list URL from the current state plus changes; defaults are left out. */
export function leadListHref(base: string, query: Partial<LeadQuery>, extra: Record<string, string | null> = {}): string {
  const params = new URLSearchParams();
  if (query.view && query.view !== DEFAULT_VIEW[query.mode ?? "register"]) params.set("ansicht", query.view);
  if (query.q) params.set("q", query.q);
  if (query.priority) params.set("prio", query.priority);
  if (query.stage) params.set("stufe", query.stage);
  if (query.industry) params.set("gewerk", query.industry);
  if (query.group && !query.groupFixed) params.set("gruppe", query.group);
  if (query.owner) params.set("wer", query.owner);
  if (query.sort) params.set("sort", query.sort);
  if (query.sort && query.dir === "desc") params.set("dir", "desc");
  if (query.page && query.page > 1) params.set("seite", String(query.page));
  for (const [key, value] of Object.entries(extra)) {
    if (value) params.set(key, value);
  }
  const search = params.toString();
  return search ? `${base}?${search}` : base;
}

// ---------------------------------------------------------------------------
// List
// ---------------------------------------------------------------------------

export type LeadRow = {
  id: string;
  name: string;
  status: CompanyStatus;
  lead_stage: LeadStage;
  priority: string | null;
  industry: string | null;
  city: string | null;
  phone: string | null;
  next_step: string | null;
  next_step_kind: NextStepKind | null;
  next_step_due: string | null;
  last_activity_at: string | null;
  last_mailed_on: string | null;
  group: { name: string } | null;
  is_focus: boolean;
  do_not_contact: boolean;
  owner: { name: string } | null;
  contact: { name: string | null; role: string | null; phone: string | null } | null;
};

const ROW_COLUMNS =
  "id, name, status, lead_stage, priority, industry, city, phone, next_step, next_step_kind, next_step_due, last_activity_at, last_mailed_on, is_focus, do_not_contact, group:lead_groups(name), owner:members(name), contacts(name, role, phone, is_primary)";

/** Characters that would break a PostgREST `or` filter are dropped from searches. */
function cleanSearch(q: string): string {
  return q.replace(/[,()*%\\:"]/g, " ").replace(/\s+/g, " ").trim();
}

type Supabase = Awaited<ReturnType<typeof requireMember>>["supabase"];
// The filter builder's type is long and internal; this keeps the helpers readable.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Filterable = any;

function applyView(query: Filterable, view: LeadView, today: string): Filterable {
  const staleBefore = new Date(Date.now() - STALE_AFTER_DAYS * 86_400_000).toISOString();
  switch (view) {
    case "leads":
      return query.eq("status", "lead").in("lead_stage", OPEN_STAGES);
    case "heute":
      return query.neq("status", "inactive").eq("do_not_contact", false).lte("next_step_due", today);
    case "ohne-schritt":
      return query.eq("status", "lead").in("lead_stage", OPEN_STAGES).eq("do_not_contact", false).is("next_step", null).is("next_step_kind", null);
    case "vernachlaessigt":
      return query
        .eq("status", "lead")
        .in("lead_stage", ["contacted", "meeting", "proposal"])
        .or(`last_activity_at.is.null,last_activity_at.lt.${staleBefore}`);
    case "kunden":
      return query.eq("status", "customer");
    case "verloren":
      return query.eq("lead_stage", "lost");
    case "offen":
      return query.eq("do_not_contact", false).in("lead_stage", ["new", "contacted"]).is("last_mailed_on", null);
    case "versendet":
      return query.eq("do_not_contact", false).not("last_mailed_on", "is", null).in("lead_stage", ["new", "contacted"]);
    case "rueckmeldung":
      return query.eq("do_not_contact", false).in("lead_stage", ["meeting", "proposal", "won"]);
    case "kein-interesse":
      return query.eq("do_not_contact", false).eq("lead_stage", "lost");
    case "widerspruch":
      return query.eq("do_not_contact", true);
    case "alle":
      return query;
  }
}

function scoped(query: Filterable, group: string | null): Filterable {
  return group ? query.eq("group_id", group) : query;
}

async function searchIds(supabase: Supabase, q: string): Promise<string[]> {
  const { data, error } = await supabase.from("contacts").select("company_id").ilike("name", `%${q}%`).limit(200);
  if (error) throw error;
  return [...new Set(data.map((c) => c.company_id))];
}

export async function listLeads(query: LeadQuery): Promise<{ rows: LeadRow[]; total: number }> {
  const { supabase } = await requireMember();
  const today = todayIso();

  let builder: Filterable = supabase.from("companies").select(ROW_COLUMNS, { count: "exact" });
  builder = applyView(scoped(builder, query.group), query.view, today);

  if (query.q) {
    const q = cleanSearch(query.q);
    if (q) {
      const ids = await searchIds(supabase, q);
      // Quoted so spaces and dots in names ("Dipl.-Ing. Semrau") stay part of the value.
      const parts = [`name.ilike."*${q}*"`, `city.ilike."*${q}*"`, `industry.ilike."*${q}*"`, `postal_code.ilike."${q}*"`];
      if (ids.length > 0) parts.push(`id.in.(${ids.join(",")})`);
      builder = builder.or(parts.join(","));
    }
  }
  if (query.priority) builder = builder.eq("priority", query.priority);
  if (query.stage) builder = builder.eq("lead_stage", query.stage);
  if (query.industry) builder = builder.eq("industry", query.industry);
  if (query.owner) builder = builder.eq("owner_id", query.owner);

  const ascending = query.dir === "asc";
  switch (query.sort) {
    case "name":
      builder = builder.order("name", { ascending });
      break;
    case "prio":
      builder = builder.order("priority", { ascending, nullsFirst: false }).order("name");
      break;
    case "stufe":
      builder = builder.order("lead_stage", { ascending }).order("name");
      break;
    case "faellig":
      builder = builder.order("next_step_due", { ascending, nullsFirst: false }).order("name");
      break;
    case "kontakt":
      builder = builder.order("last_activity_at", { ascending, nullsFirst: ascending }).order("name");
      break;
    case "ort":
      builder = builder.order("city", { ascending, nullsFirst: false }).order("name");
      break;
    default:
      // Work first: focus, then what is due, then the strongest leads.
      builder = builder
        .order("is_focus", { ascending: false })
        .order("next_step_due", { ascending: true, nullsFirst: false })
        .order("priority", { ascending: true, nullsFirst: false })
        .order("name");
  }

  const from = (query.page - 1) * PAGE_SIZE;
  const { data, error, count } = await builder.range(from, from + PAGE_SIZE - 1);
  if (error) throw error;

  type Raw = Omit<LeadRow, "contact"> & {
    contacts: { name: string | null; role: string | null; phone: string | null; is_primary: boolean }[];
  };
  const rows = (data as Raw[]).map(({ contacts, ...rest }) => {
    const primary = contacts.find((c) => c.is_primary) ?? contacts[0] ?? null;
    return { ...rest, contact: primary ? { name: primary.name, role: primary.role, phone: primary.phone } : null };
  });
  return { rows, total: count ?? rows.length };
}

/** Number of companies in each view, for the tab badges. */
export async function countLeadViews(mode: ListMode, group: string | null): Promise<Partial<Record<LeadView, number>>> {
  const { supabase } = await requireMember();
  const today = todayIso();
  const entries = await Promise.all(
    viewsFor(mode).map(async ({ value }) => {
      const base = scoped(supabase.from("companies").select("id", { count: "exact", head: true }), group);
      const { count, error } = await applyView(base, value, today);
      if (error) throw error;
      return [value, count ?? 0] as const;
    }),
  );
  return Object.fromEntries(entries) as Partial<Record<LeadView, number>>;
}

/** Distinct trades for the filter menu. */
export async function listIndustries(group: string | null): Promise<string[]> {
  const { supabase } = await requireMember();
  const { data, error } = await scoped(supabase.from("companies").select("industry"), group).not("industry", "is", null).limit(5000);
  if (error) throw error;
  return [...new Set((data as { industry: string }[]).map((d) => d.industry))].sort((a, b) => a.localeCompare(b, "de"));
}

// ---------------------------------------------------------------------------
// Detail
// ---------------------------------------------------------------------------

export type Contact = {
  id: string;
  salutation: string | null;
  name: string | null;
  role: string | null;
  email: string | null;
  phone: string | null;
  is_primary: boolean;
};

export type Activity = {
  id: string;
  kind: ActivityKind;
  call_outcome: CallOutcome | null;
  body: string | null;
  occurred_at: string;
  author: { name: string } | null;
};

export type LeadDetail = {
  id: string;
  name: string;
  status: CompanyStatus;
  lead_stage: LeadStage;
  priority: string | null;
  source: string | null;
  industry: string | null;
  legal_form: string | null;
  size_hint: string | null;
  street: string | null;
  postal_code: string | null;
  city: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  lost_reason: string | null;
  do_not_contact: boolean;
  owner_id: string | null;
  next_step: string | null;
  next_step_kind: NextStepKind | null;
  next_step_due: string | null;
  call_attempts: number;
  group_id: string | null;
  group: LeadGroup | null;
  last_mailed_on: string | null;
  is_focus: boolean;
  note: string | null;
  drive_url: string | null;
  customer_since: string | null;
  last_activity_at: string | null;
  created_at: string;
  contacts: Contact[];
  activities: Activity[];
};

const DETAIL_COLUMNS =
  "id, name, status, lead_stage, priority, source, industry, legal_form, size_hint, street, postal_code, city, website, phone, email, lost_reason, do_not_contact, owner_id, next_step, next_step_kind, next_step_due, call_attempts, group_id, group:lead_groups(id, name, slug, kind), last_mailed_on, is_focus, note, drive_url, customer_since, last_activity_at, created_at";

export async function getLead(id: string): Promise<LeadDetail | null> {
  const { supabase } = await requireMember();
  const [company, contacts, activities] = await Promise.all([
    supabase.from("companies").select(DETAIL_COLUMNS).eq("id", id).maybeSingle(),
    supabase
      .from("contacts")
      .select("id, salutation, name, role, email, phone, is_primary")
      .eq("company_id", id)
      .order("is_primary", { ascending: false })
      .order("created_at"),
    supabase
      .from("activities")
      .select("id, kind, call_outcome, body, occurred_at, author:members(name)")
      .eq("company_id", id)
      .order("occurred_at", { ascending: false })
      .limit(100),
  ]);
  for (const result of [company, contacts, activities]) {
    if (result.error) throw result.error;
  }
  if (!company.data) return null;
  return { ...company.data, contacts: contacts.data ?? [], activities: activities.data ?? [] };
}

// ---------------------------------------------------------------------------
// Call list
// ---------------------------------------------------------------------------

export type CallTarget = {
  id: string;
  name: string;
  lead_stage: LeadStage;
  priority: string | null;
  industry: string | null;
  city: string | null;
  phone: string | null;
  next_step: string | null;
  next_step_due: string | null;
  call_attempts: number;
  owner: { name: string } | null;
  contact: { name: string | null; role: string | null; phone: string | null } | null;
};

export type CallLogEntry = {
  id: string;
  call_outcome: CallOutcome | null;
  body: string | null;
  occurred_at: string;
  author: { name: string } | null;
  company: { id: string; name: string } | null;
};

export async function getCallBoard(group: string): Promise<{ toCall: CallTarget[]; called: CallLogEntry[] }> {
  const { supabase } = await requireMember();
  const since = `${addDays(todayIso(), -14)}T00:00:00Z`;

  const [toCall, called] = await Promise.all([
    supabase
      .from("companies")
      .select(
        "id, name, lead_stage, priority, industry, city, phone, next_step, next_step_due, call_attempts, owner:members(name), contacts(name, role, phone, is_primary)",
      )
      .eq("group_id", group)
      .eq("next_step_kind", "call")
      .eq("do_not_contact", false)
      .neq("status", "inactive")
      .order("next_step_due", { ascending: true, nullsFirst: false })
      .order("priority", { ascending: true, nullsFirst: false })
      .order("name")
      .limit(300),
    supabase
      .from("activities")
      .select("id, call_outcome, body, occurred_at, author:members(name), company:companies!inner(id, name)")
      .eq("company.group_id", group)
      .eq("kind", "call")
      .gte("occurred_at", since)
      .order("occurred_at", { ascending: false })
      .limit(200),
  ]);
  if (toCall.error) throw toCall.error;
  if (called.error) throw called.error;

  return {
    toCall: toCall.data.map(({ contacts, ...rest }) => {
      const primary = contacts.find((c) => c.is_primary) ?? contacts[0] ?? null;
      return { ...rest, contact: primary ? { name: primary.name, role: primary.role, phone: primary.phone } : null };
    }),
    called: called.data,
  };
}

// ---------------------------------------------------------------------------
// Lead groups
// ---------------------------------------------------------------------------

/** All lead groups in sidebar order. Cached per request. */
export const listLeadGroups = cache(async (): Promise<LeadGroup[]> => {
  const { supabase } = await requireMember();
  const { data, error } = await supabase
    .from("lead_groups")
    .select("id, name, slug, kind")
    .order("position")
    .order("created_at");
  if (error) throw error;
  return data;
});

export async function getLeadGroup(slug: string): Promise<LeadGroup | null> {
  return (await listLeadGroups()).find((g) => g.slug === slug) ?? null;
}

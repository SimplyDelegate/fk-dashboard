"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/dal";
import { describeDbError, type ActionState } from "@/lib/action-state";
import { checkbox, httpUrl, isoDate, text, uuid } from "@/lib/form";
import { addWorkdays, isCallOutcome, isLeadChannel, isLeadStage, MAILING_NOTE, isLoggableKind, isNextStepKind, isPriority, RETRY_AFTER_WORKDAYS } from "@/lib/crm";
import { todayIso } from "@/lib/dates";
import { isCompanyStatus } from "@/lib/labels";

/** Only list pages may be returned to after creating a lead. */
function returnPath(formData: FormData): string {
  const value = text(formData, "return_to");
  return value === "/firmen/anrufe" || value === "/firmen/e-rechnung" ? value : "/firmen";
}

/** "" means: belongs to neither the call list nor the mailing. */
function channel(formData: FormData): "phone" | "mail" | null | "invalid" {
  const value = text(formData, "channel");
  if (!value) return null;
  return isLeadChannel(value) ? value : "invalid";
}

function selectedIds(formData: FormData): string[] {
  return formData
    .getAll("ids")
    .filter((v): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v))
    .slice(0, 500);
}

function salutation(formData: FormData): "Herr" | "Frau" | null {
  const value = text(formData, "salutation");
  return value === "Herr" || value === "Frau" ? value : null;
}

/** Websites are stored as typed ("firma.de"); a scheme is only added for links. */
function website(formData: FormData): string | null | "invalid" {
  const value = text(formData, "website");
  if (!value) return null;
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    new URL(withScheme);
    return value;
  } catch {
    return "invalid";
  }
}

function done() {
  revalidatePath("/", "layout");
}

// ---------------------------------------------------------------------------
// Leads
// ---------------------------------------------------------------------------

export async function createLead(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();

  const name = text(formData, "name");
  const priority = text(formData, "priority");
  const kind = text(formData, "next_step_kind");
  const site = website(formData);
  if (!name) return { error: "Bitte den Namen der Firma angeben." };
  if (priority && !isPriority(priority)) return { error: "Ungültige Priorität." };
  if (kind && !isNextStepKind(kind)) return { error: "Ungültige Art des nächsten Schritts." };
  if (site === "invalid") return { error: "Die Website ist keine gültige Adresse." };
  const leadChannel = channel(formData);
  if (leadChannel === "invalid") return { error: "Ungültiger Bereich." };

  const { data, error } = await supabase
    .from("companies")
    .insert({
      name,
      status: "lead",
      channel: leadChannel,
      priority: priority as "A" | "B" | "C" | null,
      industry: text(formData, "industry"),
      city: text(formData, "city"),
      phone: text(formData, "phone"),
      website: site,
      source: text(formData, "source"),
      owner_id: uuid(formData, "owner_id"),
      next_step_kind: kind && isNextStepKind(kind) ? kind : null,
      next_step: text(formData, "next_step"),
      next_step_due: isoDate(formData, "next_step_due"),
    })
    .select("id")
    .single();
  if (error) return { error: describeDbError(error) };

  const contact = {
    salutation: salutation(formData),
    name: text(formData, "contact_name"),
    role: text(formData, "contact_role"),
    phone: text(formData, "contact_phone"),
    email: text(formData, "contact_email"),
  };
  if (contact.name || contact.phone || contact.email) {
    const result = await supabase.from("contacts").insert({ ...contact, company_id: data.id, is_primary: true });
    if (result.error) return { error: describeDbError(result.error) };
  }

  done();
  redirect(`${returnPath(formData)}?lead=${data.id}`);
}

export async function updateLead(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();

  const id = uuid(formData, "id");
  const name = text(formData, "name");
  const status = formData.get("status");
  const priority = text(formData, "priority");
  const kind = text(formData, "next_step_kind");
  const site = website(formData);
  const driveUrl = httpUrl(formData, "drive_url");

  if (!id) return { error: "Unbekannter Eintrag." };
  if (!name) return { error: "Bitte den Namen der Firma angeben." };
  if (!isCompanyStatus(status)) return { error: "Ungültiger Status." };
  if (priority && !isPriority(priority)) return { error: "Ungültige Priorität." };
  if (kind && !isNextStepKind(kind)) return { error: "Ungültige Art des nächsten Schritts." };
  if (site === "invalid") return { error: "Die Website ist keine gültige Adresse." };
  if (driveUrl === "invalid") return { error: "Der Drive-Link ist keine gültige Adresse." };
  const leadChannel = channel(formData);
  if (leadChannel === "invalid") return { error: "Ungültiger Bereich." };

  const { error } = await supabase
    .from("companies")
    .update({
      name,
      status,
      channel: leadChannel,
      priority: priority as "A" | "B" | "C" | null,
      industry: text(formData, "industry"),
      legal_form: text(formData, "legal_form"),
      size_hint: text(formData, "size_hint"),
      street: text(formData, "street"),
      postal_code: text(formData, "postal_code"),
      city: text(formData, "city"),
      website: site,
      phone: text(formData, "phone"),
      email: text(formData, "email"),
      source: text(formData, "source"),
      owner_id: uuid(formData, "owner_id"),
      next_step_kind: kind && isNextStepKind(kind) ? kind : null,
      next_step: text(formData, "next_step"),
      next_step_due: isoDate(formData, "next_step_due"),
      is_focus: checkbox(formData, "is_focus"),
      do_not_contact: checkbox(formData, "do_not_contact"),
      lost_reason: text(formData, "lost_reason"),
      note: text(formData, "note"),
      drive_url: driveUrl,
    })
    .eq("id", id);
  if (error) return { error: describeDbError(error) };

  done();
  return { error: null };
}

export async function setLeadStage(formData: FormData): Promise<void> {
  const { supabase } = await requireMember();
  const id = uuid(formData, "id");
  const stage = formData.get("stage");
  if (!id || !isLeadStage(stage)) return;

  const update: { lead_stage: typeof stage; status?: "lead"; next_step_kind?: null } = { lead_stage: stage };
  // Reopening a won or lost lead makes it a lead again.
  if (stage !== "won") update.status = "lead";
  if (stage === "lost") update.next_step_kind = null;

  const { error } = await supabase.from("companies").update(update).eq("id", id);
  if (error) throw new Error(describeDbError(error));
  done();
}

// ---------------------------------------------------------------------------
// Contacts
// ---------------------------------------------------------------------------

export async function saveContact(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();
  const id = uuid(formData, "id");
  const companyId = uuid(formData, "company_id");
  if (!companyId) return { error: "Unbekannte Firma." };

  const values = {
    salutation: salutation(formData),
    name: text(formData, "name"),
    role: text(formData, "role"),
    phone: text(formData, "phone"),
    email: text(formData, "email"),
    is_primary: checkbox(formData, "is_primary"),
  };
  if (!values.name && !values.phone && !values.email) {
    return { error: "Bitte mindestens Name, Telefon oder E-Mail angeben." };
  }

  // Only one primary contact per company.
  if (values.is_primary) {
    const reset = await supabase.from("contacts").update({ is_primary: false }).eq("company_id", companyId).eq("is_primary", true);
    if (reset.error) return { error: describeDbError(reset.error) };
  }

  const { error } = id
    ? await supabase.from("contacts").update(values).eq("id", id)
    : await supabase.from("contacts").insert({ ...values, company_id: companyId });
  if (error) return { error: describeDbError(error) };

  done();
  return { error: null };
}

export async function deleteContact(formData: FormData): Promise<void> {
  const { supabase } = await requireMember();
  const id = uuid(formData, "id");
  if (!id) return;
  const { error } = await supabase.from("contacts").delete().eq("id", id);
  if (error) throw new Error(describeDbError(error));
  done();
}

// ---------------------------------------------------------------------------
// History
// ---------------------------------------------------------------------------

export async function logActivity(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();
  const companyId = uuid(formData, "company_id");
  const kind = formData.get("kind");
  const body = text(formData, "body");
  if (!companyId) return { error: "Unbekannte Firma." };
  if (!isLoggableKind(kind)) return { error: "Ungültige Art." };
  if (!body) return { error: "Bitte kurz notieren, worum es ging." };

  const { error } = await supabase.from("activities").insert({ company_id: companyId, kind, body });
  if (error) return { error: describeDbError(error) };

  // Writing or meeting someone counts as contact.
  if (kind !== "note") {
    await supabase.from("companies").update({ lead_stage: "contacted" }).eq("id", companyId).eq("lead_stage", "new");
  }

  done();
  return { error: null };
}

export async function deleteActivity(formData: FormData): Promise<void> {
  const { supabase } = await requireMember();
  const id = uuid(formData, "id");
  if (!id) return;
  const { error } = await supabase.from("activities").delete().eq("id", id).neq("kind", "stage_change");
  if (error) throw new Error(describeDbError(error));
  done();
}

/**
 * Logs a call and moves the lead along:
 * reached → contacted, call done · no answer → retry in two workdays ·
 * callback → call again on the agreed date · not interested → lost.
 */
export async function logCall(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();
  const companyId = uuid(formData, "company_id");
  const outcome = formData.get("outcome");
  const note = text(formData, "body");
  const callbackOn = isoDate(formData, "callback_on");
  if (!companyId) return { error: "Unbekannte Firma." };
  if (!isCallOutcome(outcome)) return { error: "Bitte das Ergebnis des Anrufs wählen." };
  if (outcome === "callback" && !callbackOn) return { error: "Wann soll zurückgerufen werden?" };

  const { data: company, error: readError } = await supabase
    .from("companies")
    .select("lead_stage, call_attempts")
    .eq("id", companyId)
    .single();
  if (readError) return { error: describeDbError(readError) };

  const { error } = await supabase.from("activities").insert({ company_id: companyId, kind: "call", call_outcome: outcome, body: note });
  if (error) return { error: describeDbError(error) };

  const today = todayIso();
  const stillNew = company.lead_stage === "new";
  const update = (() => {
    switch (outcome) {
      case "reached":
        return {
          call_attempts: 0,
          next_step_kind: null,
          next_step: null,
          next_step_due: null,
          ...(stillNew ? { lead_stage: "contacted" as const } : {}),
        };
      case "no_answer":
        return {
          call_attempts: company.call_attempts + 1,
          next_step_kind: "call" as const,
          next_step: `${company.call_attempts + 2}. Anrufversuch`,
          next_step_due: addWorkdays(today, RETRY_AFTER_WORKDAYS),
        };
      case "callback":
        return {
          call_attempts: 0,
          next_step_kind: "call" as const,
          next_step: "Rückruf (vereinbart)",
          next_step_due: callbackOn,
          ...(stillNew ? { lead_stage: "contacted" as const } : {}),
        };
      case "not_interested":
        return {
          call_attempts: 0,
          next_step_kind: null,
          next_step: null,
          next_step_due: null,
          lead_stage: "lost" as const,
          lost_reason: "Kein Interesse (Telefonat)",
        };
    }
  })();

  const result = await supabase.from("companies").update(update).eq("id", companyId);
  if (result.error) return { error: describeDbError(result.error) };

  done();
  return { error: null };
}

// ---------------------------------------------------------------------------
// Call list
// ---------------------------------------------------------------------------

/** Puts one or many leads on the call list, due today unless a date is already set. */
export async function addToCallList(formData: FormData): Promise<void> {
  const { supabase } = await requireMember();
  const ids = selectedIds(formData);
  if (ids.length === 0) return;

  const today = todayIso();
  const base = supabase.from("companies");
  const withoutDate = await base
    .update({ channel: "phone", next_step_kind: "call", next_step_due: today })
    .in("id", ids)
    .eq("do_not_contact", false)
    .is("next_step_due", null);
  if (withoutDate.error) throw new Error(describeDbError(withoutDate.error));
  const withDate = await supabase
    .from("companies")
    .update({ channel: "phone", next_step_kind: "call" })
    .in("id", ids)
    .eq("do_not_contact", false)
    .not("next_step_due", "is", null);
  if (withDate.error) throw new Error(describeDbError(withDate.error));

  done();
}

export async function removeFromCallList(formData: FormData): Promise<void> {
  const { supabase } = await requireMember();
  const id = uuid(formData, "id");
  if (!id) return;
  const { error } = await supabase
    .from("companies")
    .update({ next_step_kind: null, next_step: null, next_step_due: null, call_attempts: 0 })
    .eq("id", id);
  if (error) throw new Error(describeDbError(error));
  done();
}

/**
 * Records that the E-Rechnung flyer went out today. Each lead gets a letter
 * activity (the trigger stamps last_mailed_on); new leads move to "contacted".
 * Leads with a Werbewiderspruch are skipped.
 */
export async function markMailed(formData: FormData): Promise<void> {
  const { supabase } = await requireMember();
  const ids = selectedIds(formData);
  if (ids.length === 0) return;

  const allowed = await supabase.from("companies").select("id").in("id", ids).eq("do_not_contact", false);
  if (allowed.error) throw new Error(describeDbError(allowed.error));
  const targets = allowed.data.map((row) => row.id);
  if (targets.length === 0) return;

  const inserted = await supabase
    .from("activities")
    .insert(targets.map((company_id) => ({ company_id, kind: "letter" as const, body: MAILING_NOTE })));
  if (inserted.error) throw new Error(describeDbError(inserted.error));

  const staged = await supabase
    .from("companies")
    .update({ lead_stage: "contacted" })
    .in("id", targets)
    .eq("lead_stage", "new");
  if (staged.error) throw new Error(describeDbError(staged.error));

  done();
}

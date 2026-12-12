"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/dal";
import { describeDbError, type ActionState } from "@/lib/action-state";
import { checkbox, isoDate, requiredText, text, uuid } from "@/lib/form";
import { isProjectStatus } from "@/lib/labels";
import { parseEuroToCents } from "@/lib/money";

export async function saveProject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();

  const id = uuid(formData, "id");
  const name = requiredText(formData, "name");
  const companyId = uuid(formData, "company_id");
  const status = formData.get("status");
  const valueCents = parseEuroToCents(text(formData, "value") ?? "");

  if (!name) return { error: "Bitte einen Projektnamen angeben." };
  if (!companyId) return { error: "Bitte eine Firma auswählen." };
  if (!isProjectStatus(status)) return { error: "Ungültiger Status." };
  if (Number.isNaN(valueCents)) return { error: "Auftragswert bitte als Betrag angeben, z. B. 4.500 oder 4500,00." };

  const values = {
    name,
    company_id: companyId,
    status,
    owner_id: uuid(formData, "owner_id"),
    deadline: isoDate(formData, "deadline"),
    next_step: text(formData, "next_step"),
    next_step_due: isoDate(formData, "next_step_due"),
    is_focus: checkbox(formData, "is_focus"),
    value_cents: valueCents,
  };

  const { error } = id
    ? await supabase.from("projects").update(values).eq("id", id)
    : await supabase.from("projects").insert(values);

  if (error) return { error: describeDbError(error) };

  revalidatePath("/", "layout");
  redirect("/projekte");
}

export async function deleteProject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();
  const id = uuid(formData, "id");
  if (!id) return { error: "Unbekannter Eintrag." };

  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return { error: describeDbError(error) };

  revalidatePath("/", "layout");
  redirect("/projekte");
}

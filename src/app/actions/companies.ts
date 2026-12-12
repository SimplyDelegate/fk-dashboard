"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/dal";
import { describeDbError, type ActionState } from "@/lib/action-state";
import { checkbox, httpUrl, isoDate, requiredText, text, uuid } from "@/lib/form";
import { isCompanyStatus } from "@/lib/labels";

export async function saveCompany(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();

  const id = uuid(formData, "id");
  const name = requiredText(formData, "name");
  const status = formData.get("status");
  const driveUrl = httpUrl(formData, "drive_url");

  if (!name) return { error: "Bitte einen Namen angeben." };
  if (!isCompanyStatus(status)) return { error: "Ungültiger Status." };
  if (driveUrl === "invalid") return { error: "Der Drive-Link ist keine gültige URL." };

  const values = {
    name,
    status,
    contact_name: text(formData, "contact_name"),
    contact_email: text(formData, "contact_email"),
    owner_id: uuid(formData, "owner_id"),
    next_step: text(formData, "next_step"),
    next_step_due: isoDate(formData, "next_step_due"),
    is_focus: checkbox(formData, "is_focus"),
    note: text(formData, "note"),
    drive_url: driveUrl,
  };

  const { error } = id
    ? await supabase.from("companies").update(values).eq("id", id)
    : await supabase.from("companies").insert(values);

  if (error) return { error: describeDbError(error) };

  revalidatePath("/", "layout");
  redirect("/firmen");
}

export async function deleteCompany(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();
  const id = uuid(formData, "id");
  if (!id) return { error: "Unbekannter Eintrag." };

  const { error } = await supabase.from("companies").delete().eq("id", id);
  if (error) return { error: describeDbError(error) };

  revalidatePath("/", "layout");
  redirect("/firmen");
}

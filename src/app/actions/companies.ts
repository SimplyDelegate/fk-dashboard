"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireMember } from "@/lib/dal";
import { describeDbError, type ActionState } from "@/lib/action-state";
import { uuid } from "@/lib/form";

export async function deleteCompany(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();
  const id = uuid(formData, "id");
  if (!id) return { error: "Unbekannter Eintrag." };

  const { error } = await supabase.from("companies").delete().eq("id", id);
  if (error) return { error: describeDbError(error) };

  revalidatePath("/", "layout");
  redirect("/firmen");
}

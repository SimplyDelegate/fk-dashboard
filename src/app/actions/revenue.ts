"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/dal";
import { describeDbError, type ActionState } from "@/lib/action-state";
import { isoDate, text, uuid } from "@/lib/form";
import { parseEuroToCents } from "@/lib/money";

export async function addPayment(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();

  const companyId = uuid(formData, "company_id");
  const amount = parseEuroToCents(text(formData, "amount") ?? "");
  const paidOn = isoDate(formData, "paid_on");

  if (!companyId) return { error: "Bitte eine Firma auswählen." };
  if (amount === null || Number.isNaN(amount) || amount <= 0) {
    return { error: "Bitte einen gültigen Betrag angeben, z. B. 2.400 oder 2400,50." };
  }
  if (!paidOn) return { error: "Bitte ein Datum angeben." };

  const { error } = await supabase.from("payments").insert({
    company_id: companyId,
    project_id: uuid(formData, "project_id"),
    amount_cents: amount,
    paid_on: paidOn,
    note: text(formData, "note"),
  });

  if (error) return { error: describeDbError(error) };

  revalidatePath("/", "layout");
  return { error: null };
}

export async function deletePayment(formData: FormData): Promise<void> {
  const { supabase } = await requireMember();
  const id = uuid(formData, "id");
  if (!id) return;

  const { error } = await supabase.from("payments").delete().eq("id", id);
  if (error) throw new Error(describeDbError(error));

  revalidatePath("/", "layout");
}

export async function saveRevenueGoal(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();
  const goal = parseEuroToCents(text(formData, "goal") ?? "");

  if (goal === null || Number.isNaN(goal)) {
    return { error: "Bitte einen gültigen Betrag angeben." };
  }

  const { error } = await supabase
    .from("settings")
    .update({ monthly_revenue_goal_cents: goal })
    .eq("id", 1);

  if (error) return { error: describeDbError(error) };

  revalidatePath("/", "layout");
  return { error: null };
}

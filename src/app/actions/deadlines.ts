"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/dal";
import { describeDbError, type ActionState } from "@/lib/action-state";
import { isoDate, text, timeOfDay, uuid } from "@/lib/form";

const UUID = /^[0-9a-f-]{36}$/i;

function readDeadline(formData: FormData) {
  return {
    title: text(formData, "title"),
    due_on: isoDate(formData, "due_on"),
    due_time: timeOfDay(formData, "due_time"),
    owner_id: uuid(formData, "owner_id"),
  };
}

function validate({ title, due_on }: ReturnType<typeof readDeadline>): string | null {
  if (!title) return "Bitte eintragen, worum es geht.";
  if (!due_on) return "Ein Termin braucht ein Datum.";
  return null;
}

export async function addDeadline(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();
  const values = readDeadline(formData);
  const invalid = validate(values);
  if (invalid) return { error: invalid };

  const { error } = await supabase
    .from("deadlines")
    .insert({ ...values, title: values.title!, due_on: values.due_on! });
  if (error) return { error: describeDbError(error) };

  revalidatePath("/");
  return { error: null };
}

export async function updateDeadline(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();
  const id = uuid(formData, "id");
  if (!id) return { error: "Unbekannter Termin." };
  const values = readDeadline(formData);
  const invalid = validate(values);
  if (invalid) return { error: invalid };

  const { error } = await supabase
    .from("deadlines")
    .update({ ...values, title: values.title!, due_on: values.due_on! })
    .eq("id", id);
  if (error) return { error: describeDbError(error) };

  revalidatePath("/");
  return { error: null };
}

export async function completeDeadline(id: string): Promise<ActionState> {
  const { supabase } = await requireMember();
  if (!UUID.test(id)) return { error: "Unbekannter Termin." };

  const { error } = await supabase.from("deadlines").update({ done_at: new Date().toISOString() }).eq("id", id);
  if (error) return { error: describeDbError(error) };

  revalidatePath("/");
  return { error: null };
}

export async function deleteDeadline(id: string): Promise<ActionState> {
  const { supabase } = await requireMember();
  if (!UUID.test(id)) return { error: "Unbekannter Termin." };

  const { error } = await supabase.from("deadlines").delete().eq("id", id);
  if (error) return { error: describeDbError(error) };

  revalidatePath("/");
  return { error: null };
}

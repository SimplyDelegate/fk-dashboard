"use server";

import { revalidatePath } from "next/cache";
import { requireMember } from "@/lib/dal";
import { describeDbError, type ActionState } from "@/lib/action-state";
import { isoDate, text, uuid } from "@/lib/form";

function readTask(formData: FormData) {
  return {
    title: text(formData, "title"),
    project_id: uuid(formData, "project_id"),
    owner_id: uuid(formData, "owner_id"),
    due_on: isoDate(formData, "due_on"),
  };
}

export async function addTask(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();
  const { title, ...rest } = readTask(formData);
  if (!title) return { error: "Bitte eine Aufgabe eintragen." };

  const { error } = await supabase.from("tasks").insert({ title, ...rest });
  if (error) return { error: describeDbError(error) };

  revalidatePath("/", "layout");
  return { error: null };
}

export async function updateTask(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { supabase } = await requireMember();
  const id = uuid(formData, "id");
  const { title, ...rest } = readTask(formData);
  if (!id) return { error: "Unbekannte Aufgabe." };
  if (!title) return { error: "Die Aufgabe braucht einen Text." };

  const { error } = await supabase.from("tasks").update({ title, ...rest }).eq("id", id);
  if (error) return { error: describeDbError(error) };

  revalidatePath("/", "layout");
  return { error: null };
}

export async function setTaskDone(id: string, done: boolean): Promise<ActionState> {
  const { supabase } = await requireMember();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { error: "Unbekannte Aufgabe." };

  const { error } = await supabase
    .from("tasks")
    .update({ done_at: done ? new Date().toISOString() : null })
    .eq("id", id);
  if (error) return { error: describeDbError(error) };

  revalidatePath("/", "layout");
  return { error: null };
}

export async function deleteTask(id: string): Promise<ActionState> {
  const { supabase } = await requireMember();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { error: "Unbekannte Aufgabe." };

  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) return { error: describeDbError(error) };

  revalidatePath("/", "layout");
  return { error: null };
}

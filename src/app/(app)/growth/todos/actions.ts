"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";

export async function createGrowthTodo(formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  const due = String(formData.get("due_date") ?? "").trim();
  const { error } = await supabase.from("growth_todos").insert({
    user_id: user.id,
    title,
    due_date: due || null,
    notes: String(formData.get("notes") ?? "").trim() || null,
  });
  if (error) throw error;
  revalidatePath("/growth/todos");
  revalidatePath("/growth");
}

export async function toggleGrowthTodo(id: string, done: boolean) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("growth_todos").update({ done }).eq("id", id);
  if (error) throw error;
  revalidatePath("/growth/todos");
  revalidatePath("/growth");
}

export async function deleteGrowthTodo(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("growth_todos").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/growth/todos");
  revalidatePath("/growth");
}

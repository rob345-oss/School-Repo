"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";

export async function createGoal(formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  const target = String(formData.get("target_date") ?? "").trim();
  const { error } = await supabase.from("goals").insert({
    user_id: user.id,
    title,
    target_date: target || null,
    notes: String(formData.get("notes") ?? "") || null,
  });
  if (error) throw new Error(error.message);
  revalidatePath("/growth/goals");
  revalidatePath("/growth");
  revalidatePath("/growth/insights");
}

export async function setGoalStatus(
  id: string,
  status: "active" | "done" | "paused",
) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("goals").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/growth/goals");
  revalidatePath("/growth/insights");
}

export async function deleteGoal(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("goals").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/growth/goals");
}

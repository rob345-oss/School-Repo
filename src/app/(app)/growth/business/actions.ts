"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";

export async function createBusinessIdea(formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  const { error } = await supabase.from("business_ideas").insert({
    user_id: user.id,
    title,
    problem: String(formData.get("problem") ?? "") || null,
    solution: String(formData.get("solution") ?? "") || null,
    notes: String(formData.get("notes") ?? "") || null,
  });
  if (error) throw error;
  revalidatePath("/growth/business");
}

export async function updateIdeaStatus(
  id: string,
  status: "backlog" | "exploring" | "parked" | "done",
) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("business_ideas")
    .update({ status })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/growth/business");
}

export async function deleteBusinessIdea(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("business_ideas").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/growth/business");
}

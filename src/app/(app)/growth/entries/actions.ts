"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";

export async function createGrowthEntry(formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") ?? "Entry").trim() || "Entry";
  const body = String(formData.get("body") ?? "");
  const { error } = await supabase.from("growth_entries").insert({
    user_id: user.id,
    title,
    body,
  });
  if (error) throw error;
  revalidatePath("/growth/entries");
  revalidatePath("/growth");
}

export async function deleteGrowthEntry(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("growth_entries").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/growth/entries");
}

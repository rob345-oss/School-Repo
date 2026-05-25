"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { PostgrestError } from "@supabase/supabase-js";

import { requireUser } from "@/lib/auth";

function throwDbError(context: string, error: PostgrestError): never {
  throw new Error(`${context}: ${error.message} (${error.code})`);
}

export async function createBusinessIdea(formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) {
    redirect("/growth/business");
  }
  const { error } = await supabase.from("business_ideas").insert({
    user_id: user.id,
    title,
    problem: String(formData.get("problem") ?? "") || null,
    solution: String(formData.get("solution") ?? "") || null,
    notes: String(formData.get("notes") ?? "") || null,
  });
  if (error) throwDbError("Could not save business idea", error);
  revalidatePath("/growth/business");
  revalidatePath("/growth", "layout");
  redirect("/growth/business");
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
  if (error) throwDbError("Could not update idea status", error);
  revalidatePath("/growth/business");
  revalidatePath("/growth", "layout");
}

export async function deleteBusinessIdea(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("business_ideas").delete().eq("id", id);
  if (error) throwDbError("Could not delete business idea", error);
  revalidatePath("/growth/business");
  revalidatePath("/growth", "layout");
}

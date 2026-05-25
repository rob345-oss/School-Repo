"use server";

import { revalidatePath } from "next/cache";
import type { PostgrestError } from "@supabase/supabase-js";

import { requireUser } from "@/lib/auth";

function throwDbError(context: string, error: PostgrestError) {
  throw new Error(`${context}: ${error.message} (${error.code})`);
}

export async function createCaptureItem(formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  const kind = String(formData.get("kind") ?? "note") as "note" | "task" | "idea";
  const { error } = await supabase.from("capture_items").insert({
    user_id: user.id,
    title,
    kind: kind === "task" || kind === "idea" ? kind : "note",
    body: String(formData.get("body") ?? "") || null,
  });
  if (error) throwDbError("Could not save capture item", error);
  revalidatePath("/growth/capture");
}

export async function toggleCaptureArchived(id: string, archived: boolean) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("capture_items")
    .update({ archived })
    .eq("id", id);
  if (error) throwDbError("Could not update capture item", error);
  revalidatePath("/growth/capture");
}

export async function deleteCaptureItem(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("capture_items").delete().eq("id", id);
  if (error) throwDbError("Could not delete capture item", error);
  revalidatePath("/growth/capture");
}

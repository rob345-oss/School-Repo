"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";

export async function saveWeeklyReview(formData: FormData) {
  const { supabase, user } = await requireUser();
  const weekStart = String(formData.get("week_start") ?? "").trim();
  if (!weekStart) return;

  const row = {
    user_id: user.id,
    week_start: weekStart,
    wins: String(formData.get("wins") ?? ""),
    struggles: String(formData.get("struggles") ?? ""),
    focus_next: String(formData.get("focus_next") ?? ""),
  };

  const { error } = await supabase.from("weekly_reviews").upsert(row, {
    onConflict: "user_id,week_start",
  });
  if (error) throw error;
  revalidatePath("/growth/review");
}

export async function deleteWeeklyReviewAction(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("weekly_reviews").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/growth/review");
}

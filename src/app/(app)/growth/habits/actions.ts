"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import { parseHabitCadence } from "@/lib/habit-cadence";

function throwDbError(context: string, message: string): never {
  throw new Error(`${context}: ${message}`);
}

export async function createHabit(formData: FormData) {
  const { supabase, user } = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const cadence = parseHabitCadence(String(formData.get("cadence") ?? ""));
  const { error } = await supabase.from("habits").insert({
    user_id: user.id,
    name,
    cadence,
  });
  if (error) throwDbError("Could not create habit", error.message);
  revalidatePath("/growth/habits");
  revalidatePath("/growth");
  revalidatePath("/growth/insights");
}

export async function updateHabitCadence(habitId: string, cadenceRaw: string) {
  const { supabase, user } = await requireUser();
  const cadence = parseHabitCadence(cadenceRaw);
  const { error } = await supabase
    .from("habits")
    .update({ cadence })
    .eq("id", habitId)
    .eq("user_id", user.id);
  if (error) throwDbError("Could not update habit", error.message);
  revalidatePath("/growth/habits");
  revalidatePath("/growth");
  revalidatePath("/growth/insights");
}

export async function toggleHabitDay(habitId: string, loggedDate: string) {
  const { supabase, user } = await requireUser();
  const { data: existing } = await supabase
    .from("habit_logs")
    .select("id")
    .eq("habit_id", habitId)
    .eq("logged_date", loggedDate)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("habit_logs")
      .delete()
      .eq("id", existing.id);
    if (error) throwDbError("Could not update habit log", error.message);
  } else {
    const { error } = await supabase.from("habit_logs").insert({
      user_id: user.id,
      habit_id: habitId,
      logged_date: loggedDate,
    });
    if (error) throwDbError("Could not update habit log", error.message);
  }
  revalidatePath("/growth/habits");
  revalidatePath("/growth");
  revalidatePath("/growth/insights");
}

export async function deleteHabit(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("habits").delete().eq("id", id);
  if (error) throwDbError("Could not delete habit", error.message);
  revalidatePath("/growth/habits");
  revalidatePath("/growth");
  revalidatePath("/growth/insights");
}

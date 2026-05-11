"use server";

import { addWeeks, startOfWeek } from "date-fns";
import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import { IM } from "@/lib/ironman-paths";

function rv(...paths: string[]) {
  paths.forEach((p) => revalidatePath(p));
}

/** Tables exposed to generic upsert/delete from the app (RLS still applies). */
const UPSERTABLE_TABLES = new Set([
  "gear",
  "nutrition_logs",
  "favorite_meals",
  "notes",
  "research_logs",
  "budget_items",
  "races",
  "race_checklist_items",
  "training_plans",
  "training_weeks",
  "training_sessions",
  "daily_checkins",
  "injury_logs",
  "race_simulations",
  "routes",
  "personal_bests",
  "weekly_reviews",
  "uploaded_files",
]);

function assertUpsertable(table: string) {
  if (!UPSERTABLE_TABLES.has(table)) {
    throw new Error("Invalid table");
  }
}

export async function saveWorkout(
  id: string | null,
  values: Record<string, unknown>,
) {
  const { supabase, user } = await requireUser();
  const row = { ...values, user_id: user.id } as Record<string, unknown>;
  if (row.start_time === "") row.start_time = null;
  if (id) {
    const { error } = await supabase
      .from("workouts")
      .update(row)
      .eq("id", id)
      .eq("user_id", user.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from("workouts").insert(row);
    if (error) throw error;
  }
  rv(IM, `${IM}/calendar`, `${IM}/analytics`, `${IM}/workouts/${id ?? "new"}`);
}

export async function deleteWorkout(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("workouts")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw error;
  rv(IM, `${IM}/calendar`);
}

export async function duplicateWorkout(id: string, newDate: string) {
  const { supabase, user } = await requireUser();
  const { data: src, error: fetchErr } = await supabase
    .from("workouts")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();
  if (fetchErr || !src) throw fetchErr ?? new Error("Not found");
  const { id: _i, created_at: _c, updated_at: _u, completed_at: _co, ...rest } =
    src as Record<string, unknown>;
  const insert = {
    ...rest,
    user_id: user.id,
    scheduled_date: newDate,
    status: "planned",
    completed_at: null,
    actual_duration_minutes: null,
    actual_distance_km: null,
    actual_intensity: null,
    actual_rpe: null,
    avg_heart_rate: null,
    avg_pace_sec_per_km: null,
    avg_speed_kmh: null,
    avg_power_watts: null,
    how_felt: null,
    pain_injury_notes: null,
    lessons_learned: null,
  };
  const { error } = await supabase.from("workouts").insert(insert);
  if (error) throw error;
  rv(`${IM}/calendar`, IM);
}

export async function rescheduleWorkout(
  id: string,
  scheduled_date: string,
  start_time: string | null,
) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("workouts")
    .update({
      scheduled_date,
      start_time,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw error;
  rv(`${IM}/calendar`, IM);
}

export async function upsertRow(
  table: string,
  id: string | null,
  values: Record<string, unknown>,
  paths: string[],
) {
  assertUpsertable(table);
  const { supabase, user } = await requireUser();
  const { id: _drop, user_id: _u, ...rest } = values;
  const row = { ...rest, user_id: user.id };
  if (id) {
    const { error } = await supabase
      .from(table)
      .update(row)
      .eq("id", id)
      .eq("user_id", user.id);
    if (error) throw error;
  } else {
    const { error } = await supabase.from(table).insert(row);
    if (error) throw error;
  }
  paths.forEach((p) => revalidatePath(p));
}

export async function deleteRow(table: string, id: string, paths: string[]) {
  assertUpsertable(table);
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from(table)
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw error;
  paths.forEach((p) => revalidatePath(p));
}

export async function updateProfile(values: Record<string, unknown>) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("profiles")
    .update({ ...values, updated_at: new Date().toISOString() })
    .eq("id", user.id);
  if (error) throw error;
  rv(`${IM}/settings`, IM);
}

export async function toggleChecklistItem(id: string, checked: boolean) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("race_checklist_items")
    .update({ checked })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw error;
  rv(`${IM}/checklists`);
}

export async function applyTrainingWeekToCalendar(weekId: string) {
  const { supabase, user } = await requireUser();
  const { data: week, error: wErr } = await supabase
    .from("training_weeks")
    .select("*, training_plans(start_date)")
    .eq("id", weekId)
    .eq("user_id", user.id)
    .single();
  if (wErr || !week) throw wErr ?? new Error("Week not found");

  const plan = week.training_plans as { start_date: string | null } | null;
  const anchor = plan?.start_date
    ? new Date(plan.start_date + "T12:00:00")
    : startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekMonday = addWeeks(anchor, (week.week_index as number) - 1);

  const { data: sessions, error: sErr } = await supabase
    .from("training_sessions")
    .select("*")
    .eq("week_id", weekId)
    .eq("user_id", user.id)
    .order("sort_order");
  if (sErr) throw sErr;

  const rows = (sessions ?? []).map((s) => {
    const d = new Date(weekMonday);
    d.setDate(d.getDate() + (s.day_of_week as number));
    return {
      user_id: user.id,
      training_week_id: weekId,
      sport_type: s.sport,
      scheduled_date: d.toISOString().slice(0, 10),
      status: "planned",
      planned_duration_minutes: s.target_duration_minutes,
      planned_distance_km: s.target_distance_km,
      notes: s.notes,
    };
  });

  if (rows.length) {
    const { error } = await supabase.from("workouts").insert(rows);
    if (error) throw error;
  }
  rv(`${IM}/calendar`, `${IM}/plans`);
}

export async function uploadTrainingFile(formData: FormData) {
  const { supabase, user } = await requireUser();
  const file = formData.get("file") as File | null;
  const title = (formData.get("title") as string)?.trim() || "Upload";
  const fileCategory = (formData.get("file_category") as string)?.trim() || null;
  if (!file || file.size === 0) throw new Error("No file");

  const safeName = file.name.replace(/[^\w.\-]+/g, "_");
  const path = `${user.id}/${Date.now()}_${safeName}`;

  const { error: upErr } = await supabase.storage
    .from("training-files")
    .upload(path, file, { upsert: false });
  if (upErr) throw upErr;

  const { error: insErr } = await supabase.from("uploaded_files").insert({
    user_id: user.id,
    bucket: "training-files",
    storage_path: path,
    mime_type: file.type || null,
    title,
    file_category: fileCategory,
  });
  if (insErr) throw insErr;

  rv(`${IM}/files`);
}

const DEFAULT_CHECKLIST: { section: string; title: string }[] = [
  { section: "Swim gear", title: "Goggles" },
  { section: "Swim gear", title: "Cap" },
  { section: "Bike gear", title: "Bike + race wheels" },
  { section: "Bike gear", title: "Helmet" },
  { section: "Run gear", title: "Race shoes" },
  { section: "Run gear", title: "Hat / visor" },
  { section: "Nutrition", title: "Race-day fuel plan" },
  { section: "Documents", title: "ID / waiver" },
  { section: "Travel", title: "Flights / hotel confirmations" },
  { section: "Morning-of-race", title: "Breakfast plan" },
  { section: "Transition bag", title: "T1 / T2 bags packed" },
  { section: "Emergency backup", title: "Spare tubes / patch kit" },
];

export async function seedRaceChecklist(raceId: string) {
  const { supabase, user } = await requireUser();
  const { count } = await supabase
    .from("race_checklist_items")
    .select("id", { count: "exact", head: true })
    .eq("race_id", raceId)
    .eq("user_id", user.id);

  if (count && count > 0) {
    throw new Error("Checklist already has items for this race");
  }

  const rows = DEFAULT_CHECKLIST.map((item, i) => ({
    user_id: user.id,
    race_id: raceId,
    section: item.section,
    title: item.title,
    sort_order: i,
    checked: false,
  }));

  const { error } = await supabase.from("race_checklist_items").insert(rows);
  if (error) throw error;
  rv(`${IM}/checklists`);
}

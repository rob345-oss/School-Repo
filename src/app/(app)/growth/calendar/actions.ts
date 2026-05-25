"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import type { CalendarEventType } from "@/lib/types/database";

const VALID_TYPES = new Set<string>([
  "assignment",
  "exam",
  "deadline",
  "study",
  "reminder",
  "personal",
  "appointment",
  "focus",
]);

function coerceType(v: string): CalendarEventType {
  return VALID_TYPES.has(v) ? (v as CalendarEventType) : "personal";
}

export async function createPersonalCalendarEvent(input: {
  title: string;
  description?: string | null;
  start_at: string;
  end_at: string;
  all_day: boolean;
  type: string;
  rrule?: string | null;
  color?: string | null;
}) {
  const { supabase, user } = await requireUser();
  const title = input.title.trim();
  if (!title) throw new Error("Title is required");
  const { error } = await supabase.from("calendar_events").insert({
    user_id: user.id,
    class_id: null,
    title,
    description: input.description?.trim() || null,
    start_at: input.start_at,
    end_at: input.end_at,
    all_day: input.all_day,
    type: coerceType(input.type),
    rrule: input.rrule?.trim() || null,
    color: input.color?.trim() || null,
    linked_task_id: null,
    linked_note_id: null,
  });
  if (error) throw error;
  revalidatePath("/growth/calendar");
  revalidatePath("/growth");
  revalidatePath("/calendar");
  revalidatePath("/dashboard");
}

export async function updatePersonalCalendarEvent(input: {
  id: string;
  title?: string;
  description?: string | null;
  start_at?: string;
  end_at?: string;
  all_day?: boolean;
  type?: string;
  rrule?: string | null;
  color?: string | null;
}) {
  const { supabase, user } = await requireUser();
  const patch: Record<string, unknown> = { class_id: null };
  if (input.title !== undefined) {
    const t = input.title.trim();
    if (!t) throw new Error("Title is required");
    patch.title = t;
  }
  if (input.description !== undefined) {
    patch.description = input.description?.trim() || null;
  }
  if (input.start_at !== undefined) patch.start_at = input.start_at;
  if (input.end_at !== undefined) patch.end_at = input.end_at;
  if (input.all_day !== undefined) patch.all_day = input.all_day;
  if (input.type !== undefined) patch.type = coerceType(input.type);
  if (input.rrule !== undefined) patch.rrule = input.rrule?.trim() || null;
  if (input.color !== undefined) patch.color = input.color?.trim() || null;

  const { data, error } = await supabase
    .from("calendar_events")
    .update(patch)
    .eq("id", input.id)
    .eq("user_id", user.id)
    .is("class_id", null)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Event not found or not editable here");
  revalidatePath("/growth/calendar");
  revalidatePath("/growth");
  revalidatePath("/calendar");
  revalidatePath("/dashboard");
}

export async function deletePersonalCalendarEvent(id: string) {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("calendar_events")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id)
    .is("class_id", null)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Event not found or not editable here");
  revalidatePath("/growth/calendar");
  revalidatePath("/growth");
  revalidatePath("/calendar");
  revalidatePath("/dashboard");
}

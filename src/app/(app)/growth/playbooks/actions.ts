"use server";

import { revalidatePath } from "next/cache";
import type { PostgrestError } from "@supabase/supabase-js";

import { requireUser } from "@/lib/auth";

function throwDbError(context: string, error: PostgrestError) {
  throw new Error(`${context}: ${error.message} (${error.code})`);
}

export async function createPlaybook(formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;
  const { error } = await supabase.from("playbooks").insert({
    user_id: user.id,
    title,
    description: String(formData.get("description") ?? "") || null,
  });
  if (error) throw error;
  revalidatePath("/growth/playbooks");
}

export async function addPlaybookStep(formData: FormData) {
  const { supabase, user } = await requireUser();
  const playbookId = String(formData.get("playbook_id") ?? "");
  if (!playbookId) return;
  const { data: pb } = await supabase
    .from("playbooks")
    .select("id")
    .eq("id", playbookId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!pb) return;

  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const { data: tail, error: tailError } = await supabase
    .from("playbook_steps")
    .select("position")
    .eq("playbook_id", playbookId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (tailError) throwDbError("Could not read playbook steps", tailError);

  const position = (tail?.position ?? 0) + 1;
  const bodyRaw = String(formData.get("body") ?? "").trim();

  const row: {
    playbook_id: string;
    title: string;
    position: number;
    body?: string | null;
  } = { playbook_id: playbookId, title, position };
  if (bodyRaw) row.body = bodyRaw;

  const { error } = await supabase.from("playbook_steps").insert(row);
  if (error) throwDbError("Could not add playbook step", error);
  revalidatePath("/growth/playbooks");
  revalidatePath(`/growth/playbooks/${playbookId}`);
}

export async function togglePlaybookStepDone(id: string, done: boolean) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("playbook_steps")
    .update({ done })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/growth/playbooks");
}

export async function deletePlaybook(id: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("playbooks").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/growth/playbooks");
}

export async function deletePlaybookStep(id: string, playbookId: string) {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("playbook_steps").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/growth/playbooks");
  revalidatePath(`/growth/playbooks/${playbookId}`);
}

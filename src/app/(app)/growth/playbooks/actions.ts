"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";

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

  const { count } = await supabase
    .from("playbook_steps")
    .select("id", { count: "exact", head: true })
    .eq("playbook_id", playbookId);

  const { error } = await supabase.from("playbook_steps").insert({
    playbook_id: playbookId,
    title,
    body: String(formData.get("body") ?? "") || null,
    position: (count ?? 0) + 1,
  });
  if (error) throw error;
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

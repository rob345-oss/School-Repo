import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";

import type { Json } from "@/lib/types/database";

type SB = SupabaseClient;

const PATH = "/growth/business-build";

function rv() {
  revalidatePath(PATH);
}

export async function updateBusinessBuildProfile(
  supabase: SB,
  userId: string,
  patch: Record<string, unknown>,
) {
  const { error } = await supabase
    .from("business_build_profiles")
    .update(patch)
    .eq("user_id", userId);
  if (error) throw error;
  rv();
}

export async function insertBusinessBuildTask(
  supabase: SB,
  userId: string,
  row: {
    name: string;
    description?: string | null;
    category: string;
    status?: string;
    priority?: string;
    owner?: string | null;
    start_date?: string | null;
    target_date?: string | null;
    completion_percent?: number;
    notes?: string | null;
    related_links?: Json;
    blocker_notes?: string | null;
  },
) {
  const { error } = await supabase.from("business_build_tasks").insert({
    user_id: userId,
    name: row.name,
    description: row.description ?? null,
    category: row.category,
    status: row.status ?? "not_started",
    priority: row.priority ?? "medium",
    owner: row.owner ?? null,
    start_date: row.start_date ?? null,
    target_date: row.target_date ?? null,
    completion_percent: row.completion_percent ?? 0,
    notes: row.notes ?? null,
    related_links: row.related_links ?? [],
    blocker_notes: row.blocker_notes ?? null,
  });
  if (error) throw error;
  rv();
}

export async function updateBusinessBuildTask(
  supabase: SB,
  userId: string,
  id: string,
  patch: Record<string, unknown>,
) {
  const { error } = await supabase
    .from("business_build_tasks")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
  rv();
}

export async function deleteBusinessBuildTask(
  supabase: SB,
  userId: string,
  id: string,
) {
  const { error } = await supabase
    .from("business_build_tasks")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
  rv();
}

export async function reorderBusinessBuildTasks(
  supabase: SB,
  userId: string,
  updates: { id: string; status: string; kanban_order: number }[],
) {
  for (const u of updates) {
    const { error } = await supabase
      .from("business_build_tasks")
      .update({ status: u.status, kanban_order: u.kanban_order })
      .eq("id", u.id)
      .eq("user_id", userId);
    if (error) throw error;
  }
  rv();
}

export async function insertDistributionChannel(
  supabase: SB,
  userId: string,
  row: {
    channel_kind: string;
    channel_label?: string | null;
    strategy?: string | null;
    status?: string;
    priority?: string;
    target_audience?: string | null;
    experiment_hypothesis?: string | null;
    metric_tracked?: string | null;
    current_result?: string | null;
    next_action?: string | null;
    notes?: string | null;
    completion_percent?: number;
  },
) {
  const { error } = await supabase.from("business_distribution_channels").insert({
    user_id: userId,
    channel_kind: row.channel_kind,
    channel_label: row.channel_label ?? null,
    strategy: row.strategy ?? null,
    status: row.status ?? "not_started",
    priority: row.priority ?? "medium",
    target_audience: row.target_audience ?? null,
    experiment_hypothesis: row.experiment_hypothesis ?? null,
    metric_tracked: row.metric_tracked ?? null,
    current_result: row.current_result ?? null,
    next_action: row.next_action ?? null,
    notes: row.notes ?? null,
    completion_percent: row.completion_percent ?? 0,
  });
  if (error) throw error;
  rv();
}

export async function updateDistributionChannel(
  supabase: SB,
  userId: string,
  id: string,
  patch: Record<string, unknown>,
) {
  const { error } = await supabase
    .from("business_distribution_channels")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
  rv();
}

export async function deleteDistributionChannel(
  supabase: SB,
  userId: string,
  id: string,
) {
  const { error } = await supabase
    .from("business_distribution_channels")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
  rv();
}

export async function reorderDistributionChannels(
  supabase: SB,
  userId: string,
  updates: { id: string; status: string; kanban_order: number }[],
) {
  for (const u of updates) {
    const { error } = await supabase
      .from("business_distribution_channels")
      .update({ status: u.status, kanban_order: u.kanban_order })
      .eq("id", u.id)
      .eq("user_id", userId);
    if (error) throw error;
  }
  rv();
}

export async function insertMilestone(
  supabase: SB,
  userId: string,
  row: {
    title: string;
    description?: string | null;
    milestone_type?: string;
    status?: string;
    due_date?: string | null;
    completion_percent?: number;
    success_criteria?: string | null;
    sort_order?: number;
  },
) {
  const { error } = await supabase.from("business_build_milestones").insert({
    user_id: userId,
    title: row.title,
    description: row.description ?? null,
    milestone_type: row.milestone_type ?? "product",
    status: row.status ?? "not_started",
    due_date: row.due_date ?? null,
    completion_percent: row.completion_percent ?? 0,
    success_criteria: row.success_criteria ?? null,
    sort_order: row.sort_order ?? 0,
  });
  if (error) throw error;
  rv();
}

export async function updateMilestone(
  supabase: SB,
  userId: string,
  id: string,
  patch: Record<string, unknown>,
) {
  const { error } = await supabase
    .from("business_build_milestones")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
  rv();
}

export async function deleteMilestone(supabase: SB, userId: string, id: string) {
  const { error } = await supabase
    .from("business_build_milestones")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
  rv();
}

export async function upsertWeeklyPriorities(
  supabase: SB,
  userId: string,
  weekStart: string,
  fields: {
    priority_1?: string | null;
    priority_2?: string | null;
    priority_3?: string | null;
    key_decision?: string | null;
    key_metric?: string | null;
    key_risk?: string | null;
    notes?: string | null;
  },
) {
  const { data: existing } = await supabase
    .from("business_weekly_priorities")
    .select("id")
    .eq("user_id", userId)
    .eq("week_start", weekStart)
    .maybeSingle();
  if (existing?.id) {
    const { error } = await supabase
      .from("business_weekly_priorities")
      .update(fields)
      .eq("id", existing.id)
      .eq("user_id", userId);
    if (error) throw error;
  } else {
    const { error } = await supabase.from("business_weekly_priorities").insert({
      user_id: userId,
      week_start: weekStart,
      ...fields,
    });
    if (error) throw error;
  }
  rv();
}

export async function upsertBusinessMetric(
  supabase: SB,
  userId: string,
  metricKey: string,
  valueNumeric: number | null,
  valueText: string | null,
  recordedOn: string,
) {
  const { error } = await supabase.from("business_metrics").insert({
    user_id: userId,
    metric_key: metricKey,
    value_numeric: valueNumeric,
    value_text: valueText,
    recorded_on: recordedOn,
  });
  if (error) throw error;
  rv();
}

export async function insertExperiment(
  supabase: SB,
  userId: string,
  row: {
    name: string;
    hypothesis?: string | null;
    status?: string;
    metric_tracked?: string | null;
    current_result?: string | null;
    next_action?: string | null;
    notes?: string | null;
    distribution_channel_id?: string | null;
  },
) {
  const { error } = await supabase.from("business_experiments").insert({
    user_id: userId,
    name: row.name,
    hypothesis: row.hypothesis ?? null,
    status: row.status ?? "planned",
    metric_tracked: row.metric_tracked ?? null,
    current_result: row.current_result ?? null,
    next_action: row.next_action ?? null,
    notes: row.notes ?? null,
    distribution_channel_id: row.distribution_channel_id ?? null,
  });
  if (error) throw error;
  rv();
}

export async function updateExperiment(
  supabase: SB,
  userId: string,
  id: string,
  patch: Record<string, unknown>,
) {
  const { error } = await supabase
    .from("business_experiments")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
  rv();
}

export async function deleteExperiment(supabase: SB, userId: string, id: string) {
  const { error } = await supabase
    .from("business_experiments")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
  rv();
}

export async function insertBlocker(
  supabase: SB,
  userId: string,
  row: {
    title: string;
    description?: string | null;
    product_task_id?: string | null;
    distribution_channel_id?: string | null;
    milestone_id?: string | null;
  },
) {
  const { error } = await supabase.from("business_blockers").insert({
    user_id: userId,
    title: row.title,
    description: row.description ?? null,
    product_task_id: row.product_task_id ?? null,
    distribution_channel_id: row.distribution_channel_id ?? null,
    milestone_id: row.milestone_id ?? null,
  });
  if (error) throw error;
  rv();
}

export async function updateBlocker(
  supabase: SB,
  userId: string,
  id: string,
  patch: Record<string, unknown>,
) {
  const { error } = await supabase
    .from("business_blockers")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
  rv();
}

export async function deleteBlocker(supabase: SB, userId: string, id: string) {
  const { error } = await supabase
    .from("business_blockers")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw error;
  rv();
}

"use server";

import { requireUser } from "@/lib/auth";
import * as mut from "@/lib/business-build/mutations";
import type { Json } from "@/lib/types/database";

export async function actionUpdateProfile(formData: FormData) {
  const { supabase, user } = await requireUser();
  await mut.updateBusinessBuildProfile(supabase, user.id, {
    business_name: String(formData.get("business_name") ?? "").trim() || "My business",
    stage: String(formData.get("stage") ?? "idea"),
    strategic_notes: String(formData.get("strategic_notes") ?? "").trim() || null,
    top_priority: String(formData.get("top_priority") ?? "").trim() || null,
    biggest_blocker: String(formData.get("biggest_blocker") ?? "").trim() || null,
  });
}

export async function actionCreateProductTask(formData: FormData) {
  const { supabase, user } = await requireUser();
  await mut.insertBusinessBuildTask(supabase, user.id, {
    name: String(formData.get("name") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim() || null,
    category: String(formData.get("category") ?? "feature"),
    status: String(formData.get("status") ?? "not_started"),
    priority: String(formData.get("priority") ?? "medium"),
    owner: String(formData.get("owner") ?? "").trim() || null,
    start_date: String(formData.get("start_date") ?? "").trim() || null,
    target_date: String(formData.get("target_date") ?? "").trim() || null,
    completion_percent: Number(formData.get("completion_percent") ?? 0),
    notes: String(formData.get("notes") ?? "").trim() || null,
    blocker_notes: String(formData.get("blocker_notes") ?? "").trim() || null,
  });
}

export async function actionUpdateProductTask(
  id: string,
  patch: Record<string, unknown>,
) {
  const { supabase, user } = await requireUser();
  await mut.updateBusinessBuildTask(supabase, user.id, id, patch);
}

export async function actionDeleteProductTask(id: string) {
  const { supabase, user } = await requireUser();
  await mut.deleteBusinessBuildTask(supabase, user.id, id);
}

export async function actionReorderProductTasks(
  updates: { id: string; status: string; kanban_order: number }[],
) {
  const { supabase, user } = await requireUser();
  await mut.reorderBusinessBuildTasks(supabase, user.id, updates);
}

export async function actionCreateDistributionChannel(formData: FormData) {
  const { supabase, user } = await requireUser();
  await mut.insertDistributionChannel(supabase, user.id, {
    channel_kind: String(formData.get("channel_kind") ?? "other"),
    channel_label: String(formData.get("channel_label") ?? "").trim() || null,
    strategy: String(formData.get("strategy") ?? "").trim() || null,
    status: String(formData.get("status") ?? "not_started"),
    priority: String(formData.get("priority") ?? "medium"),
    target_audience: String(formData.get("target_audience") ?? "").trim() || null,
    experiment_hypothesis: String(formData.get("experiment_hypothesis") ?? "").trim() || null,
    metric_tracked: String(formData.get("metric_tracked") ?? "").trim() || null,
    current_result: String(formData.get("current_result") ?? "").trim() || null,
    next_action: String(formData.get("next_action") ?? "").trim() || null,
    notes: String(formData.get("notes") ?? "").trim() || null,
    completion_percent: Number(formData.get("completion_percent") ?? 0),
  });
}

export async function actionUpdateDistributionChannel(
  id: string,
  patch: Record<string, unknown>,
) {
  const { supabase, user } = await requireUser();
  await mut.updateDistributionChannel(supabase, user.id, id, patch);
}

export async function actionDeleteDistributionChannel(id: string) {
  const { supabase, user } = await requireUser();
  await mut.deleteDistributionChannel(supabase, user.id, id);
}

export async function actionReorderDistributionChannels(
  updates: { id: string; status: string; kanban_order: number }[],
) {
  const { supabase, user } = await requireUser();
  await mut.reorderDistributionChannels(supabase, user.id, updates);
}

export async function actionCreateMilestone(formData: FormData) {
  const { supabase, user } = await requireUser();
  await mut.insertMilestone(supabase, user.id, {
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim() || null,
    milestone_type: String(formData.get("milestone_type") ?? "product"),
    status: String(formData.get("status") ?? "not_started"),
    due_date: String(formData.get("due_date") ?? "").trim() || null,
    completion_percent: Number(formData.get("completion_percent") ?? 0),
    success_criteria: String(formData.get("success_criteria") ?? "").trim() || null,
    sort_order: Number(formData.get("sort_order") ?? 0),
  });
}

export async function actionUpdateMilestone(
  id: string,
  patch: Record<string, unknown>,
) {
  const { supabase, user } = await requireUser();
  await mut.updateMilestone(supabase, user.id, id, patch);
}

export async function actionDeleteMilestone(id: string) {
  const { supabase, user } = await requireUser();
  await mut.deleteMilestone(supabase, user.id, id);
}

export async function actionSaveWeeklyPriorities(formData: FormData) {
  const { supabase, user } = await requireUser();
  const weekStart = String(formData.get("week_start") ?? "").trim();
  if (!weekStart) return;
  await mut.upsertWeeklyPriorities(supabase, user.id, weekStart, {
    priority_1: String(formData.get("priority_1") ?? "").trim() || null,
    priority_2: String(formData.get("priority_2") ?? "").trim() || null,
    priority_3: String(formData.get("priority_3") ?? "").trim() || null,
    key_decision: String(formData.get("key_decision") ?? "").trim() || null,
    key_metric: String(formData.get("key_metric") ?? "").trim() || null,
    key_risk: String(formData.get("key_risk") ?? "").trim() || null,
    notes: String(formData.get("notes") ?? "").trim() || null,
  });
}

export async function actionSaveMetric(formData: FormData) {
  const { supabase, user } = await requireUser();
  const key = String(formData.get("metric_key") ?? "").trim();
  if (!key) return;
  const numRaw = String(formData.get("value_numeric") ?? "").trim();
  const valueNumeric = numRaw === "" ? null : Number(numRaw);
  const valueText = String(formData.get("value_text") ?? "").trim() || null;
  const recordedOn =
    String(formData.get("recorded_on") ?? "").trim() ||
    new Date().toISOString().slice(0, 10);
  await mut.upsertBusinessMetric(
    supabase,
    user.id,
    key,
    valueNumeric !== null && Number.isFinite(valueNumeric) ? valueNumeric : null,
    valueText,
    recordedOn,
  );
}

export async function actionCreateExperiment(formData: FormData) {
  const { supabase, user } = await requireUser();
  const ch = String(formData.get("distribution_channel_id") ?? "").trim();
  await mut.insertExperiment(supabase, user.id, {
    name: String(formData.get("name") ?? "").trim(),
    hypothesis: String(formData.get("hypothesis") ?? "").trim() || null,
    status: String(formData.get("status") ?? "planned"),
    metric_tracked: String(formData.get("metric_tracked") ?? "").trim() || null,
    current_result: String(formData.get("current_result") ?? "").trim() || null,
    next_action: String(formData.get("next_action") ?? "").trim() || null,
    notes: String(formData.get("notes") ?? "").trim() || null,
    distribution_channel_id: ch || null,
  });
}

export async function actionUpdateExperiment(
  id: string,
  patch: Record<string, unknown>,
) {
  const { supabase, user } = await requireUser();
  await mut.updateExperiment(supabase, user.id, id, patch);
}

export async function actionDeleteExperiment(id: string) {
  const { supabase, user } = await requireUser();
  await mut.deleteExperiment(supabase, user.id, id);
}

export async function actionCreateBlocker(formData: FormData) {
  const { supabase, user } = await requireUser();
  const tid = String(formData.get("product_task_id") ?? "").trim();
  const cid = String(formData.get("distribution_channel_id") ?? "").trim();
  const mid = String(formData.get("milestone_id") ?? "").trim();
  await mut.insertBlocker(supabase, user.id, {
    title: String(formData.get("title") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim() || null,
    product_task_id: tid || null,
    distribution_channel_id: cid || null,
    milestone_id: mid || null,
  });
}

export async function actionResolveBlocker(id: string, resolved: boolean) {
  const { supabase, user } = await requireUser();
  await mut.updateBlocker(supabase, user.id, id, {
    is_resolved: resolved,
    resolved_at: resolved ? new Date().toISOString() : null,
  });
}

export async function actionDeleteBlocker(id: string) {
  const { supabase, user } = await requireUser();
  await mut.deleteBlocker(supabase, user.id, id);
}

export async function actionUpdateTaskLinks(id: string, links: Json) {
  const { supabase, user } = await requireUser();
  await mut.updateBusinessBuildTask(supabase, user.id, id, { related_links: links });
}

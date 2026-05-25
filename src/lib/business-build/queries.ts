import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  BusinessBlocker,
  BusinessBuildMilestone,
  BusinessBuildProfile,
  BusinessBuildTask,
  BusinessDistributionChannel,
  BusinessExperiment,
  BusinessMetric,
  BusinessWeeklyPriorities,
} from "@/types/business-build";

type SB = SupabaseClient;

function warnBb(name: string, message: string) {
  console.warn(`[business-build] ${name}:`, message);
}

export async function getBusinessBuildProfile(
  supabase: SB,
  userId: string,
): Promise<BusinessBuildProfile | null> {
  const { data, error } = await supabase
    .from("business_build_profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    warnBb("getBusinessBuildProfile", error.message);
    return null;
  }
  return data as BusinessBuildProfile | null;
}

export async function listBusinessBuildTasks(
  supabase: SB,
  userId: string,
): Promise<BusinessBuildTask[]> {
  const { data, error } = await supabase
    .from("business_build_tasks")
    .select("*")
    .eq("user_id", userId)
    .order("status")
    .order("kanban_order")
    .order("created_at", { ascending: false });
  if (error) {
    warnBb("listBusinessBuildTasks", error.message);
    return [];
  }
  return (data ?? []) as BusinessBuildTask[];
}

export async function listDistributionChannels(
  supabase: SB,
  userId: string,
): Promise<BusinessDistributionChannel[]> {
  const { data, error } = await supabase
    .from("business_distribution_channels")
    .select("*")
    .eq("user_id", userId)
    .order("status")
    .order("kanban_order")
    .order("created_at", { ascending: false });
  if (error) {
    warnBb("listDistributionChannels", error.message);
    return [];
  }
  return (data ?? []) as BusinessDistributionChannel[];
}

export async function listBusinessMilestones(
  supabase: SB,
  userId: string,
): Promise<BusinessBuildMilestone[]> {
  const { data, error } = await supabase
    .from("business_build_milestones")
    .select("*")
    .eq("user_id", userId)
    .order("sort_order")
    .order("due_date", { ascending: true });
  if (error) {
    warnBb("listBusinessMilestones", error.message);
    return [];
  }
  return (data ?? []) as BusinessBuildMilestone[];
}

export async function getWeeklyPriorities(
  supabase: SB,
  userId: string,
  weekStart: string,
): Promise<BusinessWeeklyPriorities | null> {
  const { data, error } = await supabase
    .from("business_weekly_priorities")
    .select("*")
    .eq("user_id", userId)
    .eq("week_start", weekStart)
    .maybeSingle();
  if (error) {
    warnBb("getWeeklyPriorities", error.message);
    return null;
  }
  return data as BusinessWeeklyPriorities | null;
}

/** Latest row per metric_key (by recorded_on). */
export async function listLatestBusinessMetrics(
  supabase: SB,
  userId: string,
): Promise<BusinessMetric[]> {
  const { data, error } = await supabase
    .from("business_metrics")
    .select("*")
    .eq("user_id", userId)
    .order("metric_key")
    .order("recorded_on", { ascending: false });
  if (error) {
    warnBb("listLatestBusinessMetrics", error.message);
    return [];
  }
  const rows = (data ?? []) as BusinessMetric[];
  const seen = new Set<string>();
  const out: BusinessMetric[] = [];
  for (const r of rows) {
    if (seen.has(r.metric_key)) continue;
    seen.add(r.metric_key);
    out.push(r);
  }
  return out;
}

export async function listBusinessExperiments(
  supabase: SB,
  userId: string,
): Promise<BusinessExperiment[]> {
  const { data, error } = await supabase
    .from("business_experiments")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) {
    warnBb("listBusinessExperiments", error.message);
    return [];
  }
  return (data ?? []) as BusinessExperiment[];
}

export async function listBusinessBlockers(
  supabase: SB,
  userId: string,
  unresolvedOnly = false,
): Promise<BusinessBlocker[]> {
  let q = supabase
    .from("business_blockers")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (unresolvedOnly) {
    q = q.eq("is_resolved", false);
  }
  const { data, error } = await q;
  if (error) {
    warnBb("listBusinessBlockers", error.message);
    return [];
  }
  return (data ?? []) as BusinessBlocker[];
}

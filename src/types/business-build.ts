/** Domain types — DB enums match `business_*` migration. */

export type BusinessBuildStage =
  | "idea"
  | "mvp"
  | "beta"
  | "launch"
  | "growth"
  | "scale";

export type BusinessTaskStatus =
  | "not_started"
  | "planning"
  | "in_progress"
  | "blocked"
  | "testing"
  | "shipped";

export type BusinessPriority = "low" | "medium" | "high" | "critical";

export type BusinessProductTaskCategory =
  | "feature"
  | "module"
  | "backend_system"
  | "frontend_page"
  | "database"
  | "auth_security"
  | "payments"
  | "ai_automation"
  | "testing"
  | "deployment"
  | "user_feedback"
  | "tech_debt";

export type BusinessDistributionChannelKind =
  | "landing_page"
  | "waitlist"
  | "seo"
  | "social_content"
  | "cold_outreach"
  | "partnerships"
  | "paid_ads"
  | "community"
  | "referrals"
  | "email_list"
  | "launch_plan"
  | "customer_interviews"
  | "sales_pipeline"
  | "case_studies"
  | "testimonials"
  | "other";

export type BusinessMilestoneType =
  | "product"
  | "distribution"
  | "revenue"
  | "operations";

export type BusinessMilestoneStatus =
  | "not_started"
  | "in_progress"
  | "done"
  | "skipped";

export type BusinessExperimentStatus =
  | "planned"
  | "running"
  | "completed"
  | "abandoned";

export type BusinessRelatedLink = { label: string; url: string };

export type BusinessBuildProfile = {
  id: string;
  user_id: string;
  business_name: string;
  stage: BusinessBuildStage;
  strategic_notes: string | null;
  top_priority: string | null;
  biggest_blocker: string | null;
  created_at: string;
  updated_at: string;
};

export type BusinessBuildTask = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  category: BusinessProductTaskCategory;
  status: BusinessTaskStatus;
  priority: BusinessPriority;
  owner: string | null;
  start_date: string | null;
  target_date: string | null;
  completion_percent: number;
  notes: string | null;
  related_links: unknown;
  blocker_notes: string | null;
  kanban_order: number;
  created_at: string;
  updated_at: string;
};

export type BusinessDistributionChannel = {
  id: string;
  user_id: string;
  channel_kind: BusinessDistributionChannelKind;
  channel_label: string | null;
  strategy: string | null;
  status: BusinessTaskStatus;
  priority: BusinessPriority;
  target_audience: string | null;
  experiment_hypothesis: string | null;
  metric_tracked: string | null;
  current_result: string | null;
  next_action: string | null;
  notes: string | null;
  completion_percent: number;
  kanban_order: number;
  created_at: string;
  updated_at: string;
};

export type BusinessBuildMilestone = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  milestone_type: BusinessMilestoneType;
  status: BusinessMilestoneStatus;
  due_date: string | null;
  completion_percent: number;
  success_criteria: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type BusinessWeeklyPriorities = {
  id: string;
  user_id: string;
  week_start: string;
  priority_1: string | null;
  priority_2: string | null;
  priority_3: string | null;
  key_decision: string | null;
  key_metric: string | null;
  key_risk: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type BusinessMetric = {
  id: string;
  user_id: string;
  metric_key: string;
  value_numeric: string | null;
  value_text: string | null;
  recorded_on: string;
  created_at: string;
  updated_at: string;
};

export type BusinessExperiment = {
  id: string;
  user_id: string;
  name: string;
  hypothesis: string | null;
  status: BusinessExperimentStatus;
  metric_tracked: string | null;
  current_result: string | null;
  next_action: string | null;
  notes: string | null;
  distribution_channel_id: string | null;
  created_at: string;
  updated_at: string;
};

export type BusinessBlocker = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  is_resolved: boolean;
  resolved_at: string | null;
  product_task_id: string | null;
  distribution_channel_id: string | null;
  milestone_id: string | null;
  created_at: string;
  updated_at: string;
};

export type NextBestAction = {
  label: string;
  detail: string;
  tab: BusinessBuildTab;
  entityId?: string;
};

export type BusinessBuildTab =
  | "overview"
  | "product"
  | "distribution"
  | "roadmap"
  | "metrics"
  | "experiments"
  | "blockers";

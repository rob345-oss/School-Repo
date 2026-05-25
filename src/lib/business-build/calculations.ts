import type {
  BusinessBuildMilestone,
  BusinessBuildTask,
  BusinessDistributionChannel,
  NextBestAction,
  BusinessPriority,
  BusinessTaskStatus,
} from "@/types/business-build";

const PRIORITY_SCORE: Record<BusinessPriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

function avgCompletionPercents(values: number[]): number {
  if (values.length === 0) return 0;
  return Math.round(
    values.reduce((a, b) => a + b, 0) / values.length,
  );
}

/** Mean of task/channel completion percentages (empty → 0). */
export function productProgressPercent(tasks: BusinessBuildTask[]): number {
  return avgCompletionPercents(tasks.map((t) => t.completion_percent));
}

export function distributionProgressPercent(
  channels: BusinessDistributionChannel[],
): number {
  return avgCompletionPercents(channels.map((c) => c.completion_percent));
}

/** Milestones: `done` → 100%; else use stored completion_percent. */
export function milestoneProgressPercent(
  milestones: BusinessBuildMilestone[],
): number {
  if (milestones.length === 0) return 0;
  const parts = milestones.map((m) =>
    m.status === "done" ? 100 : m.completion_percent,
  );
  return avgCompletionPercents(parts);
}

/**
 * Overall build progress: 35% product tasks + 35% distribution + 30% milestones.
 * Documented weighting for founder dashboard consistency.
 */
export function overallBuildProgressPercent(
  tasks: BusinessBuildTask[],
  channels: BusinessDistributionChannel[],
  milestones: BusinessBuildMilestone[],
): number {
  const p = productProgressPercent(tasks);
  const d = distributionProgressPercent(channels);
  const m = milestoneProgressPercent(milestones);
  return Math.round(p * 0.35 + d * 0.35 + m * 0.3);
}

function scoreTask(t: BusinessBuildTask): number {
  let s = PRIORITY_SCORE[t.priority] * 10;
  if (t.status === "blocked") s += 80;
  if (t.status === "in_progress") s += 25;
  if (t.status === "testing") s += 15;
  if (t.status === "planning") s += 8;
  if (t.completion_percent < 40 && t.priority === "high") s += 12;
  if (t.completion_percent < 30 && t.priority === "critical") s += 18;
  return s;
}

function scoreChannel(c: BusinessDistributionChannel): number {
  let s = PRIORITY_SCORE[c.priority] * 8;
  if (c.status === "blocked") s += 75;
  if (c.status === "in_progress") s += 20;
  if (c.completion_percent < 35 && (c.priority === "high" || c.priority === "critical"))
    s += 15;
  return s;
}

function daysUntil(isoDate: string | null): number | null {
  if (!isoDate) return null;
  const t = new Date(isoDate + "T12:00:00.000Z").getTime();
  const now = Date.now();
  return Math.ceil((t - now) / (24 * 60 * 60 * 1000));
}

function scoreMilestone(m: BusinessBuildMilestone): number {
  if (m.status === "done" || m.status === "skipped") return -1;
  let s = 10;
  const d = daysUntil(m.due_date);
  if (d !== null && d >= 0 && d <= 7) s += 50;
  if (d !== null && d >= 0 && d <= 14) s += 25;
  if (m.status === "in_progress") s += 20;
  if (m.completion_percent > 0 && m.completion_percent < 100) s += 5;
  return s;
}

export function nextBestActions(
  tasks: BusinessBuildTask[],
  channels: BusinessDistributionChannel[],
  milestones: BusinessBuildMilestone[],
  limit = 5,
): NextBestAction[] {
  type Row = NextBestAction & { _score: number };

  const rows: Row[] = [];

  for (const t of tasks) {
    if (t.status === "shipped") continue;
    rows.push({
      label: t.status === "blocked" ? `Unblock: ${t.name}` : `Ship progress: ${t.name}`,
      detail:
        t.status === "blocked"
          ? (t.blocker_notes ?? "Add blocker notes, then resolve dependencies.")
          : `${t.category} · ${t.priority} priority · ${t.completion_percent}%`,
      tab: "product",
      entityId: t.id,
      _score: scoreTask(t),
    });
  }

  for (const c of channels) {
    if (c.status === "shipped") continue;
    rows.push({
      label: `Distribution: ${c.channel_label ?? c.channel_kind}`,
      detail: c.next_action ?? c.strategy ?? "Define next experiment or action.",
      tab: "distribution",
      entityId: c.id,
      _score: scoreChannel(c),
    });
  }

  for (const m of milestones) {
    const sc = scoreMilestone(m);
    if (sc < 0) continue;
    rows.push({
      label: `Milestone: ${m.title}`,
      detail:
        m.due_date
          ? `Due ${m.due_date} · ${m.milestone_type}`
          : `${m.milestone_type} · ${m.status}`,
      tab: "roadmap",
      entityId: m.id,
      _score: sc,
    });
  }

  rows.sort((a, b) => b._score - a._score);
  return rows.slice(0, limit).map((r) => ({
    label: r.label,
    detail: r.detail,
    tab: r.tab,
    entityId: r.entityId,
  }));
}

export const TASK_STATUS_ORDER: BusinessTaskStatus[] = [
  "not_started",
  "planning",
  "in_progress",
  "blocked",
  "testing",
  "shipped",
];

export function formatTaskStatus(s: BusinessTaskStatus): string {
  const map: Record<BusinessTaskStatus, string> = {
    not_started: "Not started",
    planning: "Planning",
    in_progress: "In progress",
    blocked: "Blocked",
    testing: "Testing",
    shipped: "Shipped",
  };
  return map[s];
}

export function formatPriority(p: BusinessPriority): string {
  return p.charAt(0).toUpperCase() + p.slice(1);
}

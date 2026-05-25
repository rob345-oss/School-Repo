import { Suspense } from "react";

import { requireUser } from "@/lib/auth";
import { ensureBusinessBuildProfile } from "@/lib/business-build/bootstrap";
import {
  distributionProgressPercent,
  milestoneProgressPercent,
  nextBestActions,
  overallBuildProgressPercent,
  productProgressPercent,
} from "@/lib/business-build/calculations";
import {
  getBusinessBuildProfile,
  getWeeklyPriorities,
  listBusinessBlockers,
  listBusinessBuildTasks,
  listBusinessExperiments,
  listBusinessMilestones,
  listDistributionChannels,
  listLatestBusinessMetrics,
} from "@/lib/business-build/queries";
import { utcWeekStartMonday } from "@/lib/business-build/week";
import { BusinessBuildDashboard } from "@/components/business-build/business-build-dashboard";

export const dynamic = "force-dynamic";

export default async function BusinessBuildPage() {
  const { supabase, user } = await requireUser();
  await ensureBusinessBuildProfile(supabase, user.id);

  const weekStart = utcWeekStartMonday();

  const [
    profile,
    tasks,
    channels,
    milestones,
    weekly,
    metrics,
    experiments,
    allBlockers,
  ] = await Promise.all([
    getBusinessBuildProfile(supabase, user.id),
    listBusinessBuildTasks(supabase, user.id),
    listDistributionChannels(supabase, user.id),
    listBusinessMilestones(supabase, user.id),
    getWeeklyPriorities(supabase, user.id, weekStart),
    listLatestBusinessMetrics(supabase, user.id),
    listBusinessExperiments(supabase, user.id),
    listBusinessBlockers(supabase, user.id, false),
  ]);

  if (!profile) {
    return (
      <div className="growth-os-root rounded-2xl border border-red-200 bg-red-50/80 p-6 text-sm text-red-900 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-100">
        Could not load your Business Build profile. Check the database migration and try
        again.
      </div>
    );
  }

  const productPct = productProgressPercent(tasks);
  const distPct = distributionProgressPercent(channels);
  const msPct = milestoneProgressPercent(milestones);
  const overallPct = overallBuildProgressPercent(tasks, channels, milestones);
  const nba = nextBestActions(tasks, channels, milestones, 6);

  const shippedTasks = tasks.filter((t) => t.status === "shipped").length;
  const activeExperiments = experiments.filter(
    (e) => e.status === "running" || e.status === "planned",
  ).length;

  return (
    <Suspense
      fallback={
        <div className="growth-os-root rounded-2xl border border-[var(--growth-surface-border)] p-8 text-sm text-[var(--growth-ink-muted)]">
          Loading Business Build…
        </div>
      }
    >
      <BusinessBuildDashboard
        profile={profile}
        tasks={tasks}
        channels={channels}
        milestones={milestones}
        weekly={weekly}
        weekStart={weekStart}
        metrics={metrics}
        experiments={experiments}
        allBlockers={allBlockers}
        stats={{
          overallPct,
          productPct,
          distPct,
          msPct,
          shippedTasks,
          openBlockers: allBlockers.filter((b) => !b.is_resolved).length,
          activeExperiments,
          channelsTested: channels.filter(
            (c) => c.completion_percent > 0 || c.status !== "not_started",
          ).length,
        }}
        nextActions={nba}
      />
    </Suspense>
  );
}

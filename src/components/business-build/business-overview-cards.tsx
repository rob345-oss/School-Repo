"use client";

import { Rocket, Target, AlertTriangle, Flag } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/business-build/progress-bar";
import type {
  BusinessBuildMilestone,
  BusinessBuildProfile,
  NextBestAction,
} from "@/types/business-build";

export type OverviewStats = {
  overallPct: number;
  productPct: number;
  distPct: number;
  msPct: number;
  shippedTasks: number;
  openBlockers: number;
  activeExperiments: number;
  channelsTested: number;
};

export function BusinessOverviewCards({
  profile,
  stats,
  milestones,
  nextActions,
}: {
  profile: BusinessBuildProfile;
  stats: OverviewStats;
  milestones: BusinessBuildMilestone[];
  nextActions: NextBestAction[];
}) {
  const nextMilestone = [...milestones]
    .filter((m) => m.status !== "done" && m.status !== "skipped")
    .sort((a, b) => {
      if (!a.due_date && !b.due_date) return a.sort_order - b.sort_order;
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return a.due_date.localeCompare(b.due_date);
    })[0];

  const stageLabel = profile.stage.replace("_", " ");

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="growth-os-root border-[var(--growth-surface-border)] bg-[var(--growth-surface)] shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-[var(--growth-ink)]">
              <Rocket className="size-4 text-teal-600" />
              Build health
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-2xl font-bold tracking-tight text-[var(--growth-ink)]">
                {profile.business_name}
              </p>
              <p className="mt-1 text-xs capitalize text-[var(--growth-ink-muted)]">
                Stage · {stageLabel}
              </p>
            </div>
            <ProgressBar label="Overall" value={stats.overallPct} />
          </CardContent>
        </Card>

        <Card className="growth-os-root border-[var(--growth-surface-border)] bg-[var(--growth-surface)] shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-[var(--growth-ink)]">
              Product vs distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <ProgressBar label="Product build" value={stats.productPct} />
            <ProgressBar label="Distribution" value={stats.distPct} />
            <ProgressBar label="Milestones" value={stats.msPct} />
          </CardContent>
        </Card>

        <Card className="growth-os-root border-[var(--growth-surface-border)] bg-[var(--growth-surface)] shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-[var(--growth-ink)]">
              <Target className="size-4 text-teal-600" />
              Focus
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--growth-ink-muted)]">
                Top priority
              </p>
              <p className="text-[var(--growth-ink)]">
                {profile.top_priority?.trim() || "Set your top priority in Overview → profile."}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--growth-ink-muted)]">
                Biggest blocker
              </p>
              <p className="text-[var(--growth-ink)]">
                {profile.biggest_blocker?.trim() ||
                  (stats.openBlockers > 0
                    ? `${stats.openBlockers} open blocker(s) — see Blockers tab.`
                    : "None logged yet.")}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="growth-os-root border-[var(--growth-surface-border)] bg-[var(--growth-surface)] shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-base font-semibold text-[var(--growth-ink)]">
              <Flag className="size-4 text-teal-600" />
              Next milestone
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm">
            {nextMilestone ? (
              <div className="space-y-1">
                <p className="font-medium text-[var(--growth-ink)]">{nextMilestone.title}</p>
                <p className="text-xs text-[var(--growth-ink-muted)]">
                  {nextMilestone.due_date
                    ? `Due ${nextMilestone.due_date} · ${nextMilestone.milestone_type}`
                    : nextMilestone.milestone_type}
                </p>
                <ProgressBar value={nextMilestone.completion_percent} className="pt-2" />
              </div>
            ) : (
              <p className="text-[var(--growth-ink-muted)]">
                Add milestones in the Roadmap tab to track what is next.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="growth-os-root border-[var(--growth-surface-border)] bg-[var(--growth-surface)] shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-[var(--growth-ink)]">
            <AlertTriangle className="size-4 text-amber-600" />
            What to do next
          </CardTitle>
        </CardHeader>
        <CardContent>
          {nextActions.length === 0 ? (
            <p className="text-sm text-[var(--growth-ink-muted)]">
              Add product tasks and distribution channels — suggestions will appear here.
            </p>
          ) : (
            <ol className="list-decimal space-y-2 pl-4 text-sm text-[var(--growth-ink)]">
              {nextActions.map((a, i) => (
                <li key={i}>
                  <span className="font-medium">{a.label}</span>
                  <span className="block text-xs text-[var(--growth-ink-muted)]">{a.detail}</span>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

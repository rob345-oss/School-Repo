"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { actionUpdateProfile } from "@/app/(app)/growth/business-build/actions";
import { BusinessExperimentTracker } from "@/components/business-build/business-experiment-tracker";
import { BusinessOverviewCards, type OverviewStats } from "@/components/business-build/business-overview-cards";
import { BlockersPanel } from "@/components/business-build/blockers-panel";
import { DistributionTracker } from "@/components/business-build/distribution-tracker";
import { MilestoneRoadmap } from "@/components/business-build/milestone-roadmap";
import { ProductBuildTracker } from "@/components/business-build/product-build-tracker";
import { StartupMetricsDashboard } from "@/components/business-build/startup-metrics-dashboard";
import { WeeklyFounderPriorities } from "@/components/business-build/weekly-founder-priorities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type {
  BusinessBlocker,
  BusinessBuildMilestone,
  BusinessBuildProfile,
  BusinessBuildTask,
  BusinessDistributionChannel,
  BusinessExperiment,
  BusinessMetric,
  BusinessWeeklyPriorities,
  NextBestAction,
} from "@/types/business-build";

const TAB_IDS = [
  "overview",
  "product",
  "distribution",
  "roadmap",
  "metrics",
  "experiments",
  "blockers",
] as const;

type TabId = (typeof TAB_IDS)[number];

function isTabId(v: string | null): v is TabId {
  return !!v && (TAB_IDS as readonly string[]).includes(v);
}

const STAGES = ["idea", "mvp", "beta", "launch", "growth", "scale"] as const;

export function BusinessBuildDashboard({
  profile,
  tasks,
  channels,
  milestones,
  weekly,
  weekStart,
  metrics,
  experiments,
  allBlockers,
  stats,
  nextActions,
}: {
  profile: BusinessBuildProfile;
  tasks: BusinessBuildTask[];
  channels: BusinessDistributionChannel[];
  milestones: BusinessBuildMilestone[];
  weekly: BusinessWeeklyPriorities | null;
  weekStart: string;
  metrics: BusinessMetric[];
  experiments: BusinessExperiment[];
  allBlockers: BusinessBlocker[];
  stats: OverviewStats;
  nextActions: NextBestAction[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");
  const tab: TabId = isTabId(rawTab) ? rawTab : "overview";

  function setTab(next: TabId) {
    const q = new URLSearchParams(searchParams.toString());
    q.set("tab", next);
    router.push(`${pathname}?${q.toString()}`);
  }

  return (
    <div className="growth-os-root mx-auto max-w-[1200px] space-y-6 pb-16">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--growth-ink)]">Business Build</h1>
        <p className="mt-1 max-w-2xl text-sm text-[var(--growth-ink-muted)]">
          Founder command center: ship the product, run distribution experiments, hit milestones, and
          keep weekly priorities honest.
        </p>
      </div>

      <Tabs value={tab} onValueChange={(v) => { if (v && isTabId(v)) setTab(v); }}>
        <TabsList variant="line" className="mb-1 flex w-full flex-wrap gap-1 h-auto min-h-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="product">Product</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="roadmap">Roadmap</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
          <TabsTrigger value="experiments">Experiments</TabsTrigger>
          <TabsTrigger value="blockers">Blockers</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4 space-y-6">
          <BusinessOverviewCards
            profile={profile}
            stats={stats}
            milestones={milestones}
            nextActions={nextActions}
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="growth-os-root border-[var(--growth-surface-border)]">
              <CardHeader>
                <CardTitle className="text-base">Business profile</CardTitle>
                <p className="text-xs text-muted-foreground">
                  Name, stage, and headline risks — shown on cards above.
                </p>
              </CardHeader>
              <CardContent>
                <form
                  className="space-y-3"
                  action={async (fd) => {
                    try {
                      await actionUpdateProfile(fd);
                      toast.success("Profile saved");
                      router.refresh();
                    } catch {
                      toast.error("Save failed");
                    }
                  }}
                >
                  <div>
                    <Label htmlFor="biz-name">Business name</Label>
                    <Input
                      id="biz-name"
                      name="business_name"
                      defaultValue={profile.business_name}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Stage</Label>
                    <select
                      name="stage"
                      defaultValue={profile.stage}
                      className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                    >
                      {STAGES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="biz-tp">Top priority (manual)</Label>
                    <Textarea
                      id="biz-tp"
                      name="top_priority"
                      rows={2}
                      defaultValue={profile.top_priority ?? ""}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="biz-bb">Biggest blocker (manual)</Label>
                    <Textarea
                      id="biz-bb"
                      name="biggest_blocker"
                      rows={2}
                      defaultValue={profile.biggest_blocker ?? ""}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="biz-sn">Strategic notes</Label>
                    <Textarea
                      id="biz-sn"
                      name="strategic_notes"
                      rows={4}
                      defaultValue={profile.strategic_notes ?? ""}
                      className="mt-1"
                    />
                  </div>
                  <Button type="submit" size="sm">
                    Save profile
                  </Button>
                </form>
              </CardContent>
            </Card>

            <WeeklyFounderPriorities weekStart={weekStart} weekly={weekly} />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <MiniStat label="Features shipped" value={String(stats.shippedTasks)} hint="Product tasks in Shipped" />
            <MiniStat label="Open blockers" value={String(stats.openBlockers)} hint="Cross-cutting" />
            <MiniStat
              label="Active experiments"
              value={String(stats.activeExperiments)}
              hint="Planned + running"
            />
          </div>
        </TabsContent>

        <TabsContent value="product" className="mt-4">
          <ProductBuildTracker tasks={tasks} />
        </TabsContent>

        <TabsContent value="distribution" className="mt-4">
          <DistributionTracker channels={channels} />
        </TabsContent>

        <TabsContent value="roadmap" className="mt-4">
          <MilestoneRoadmap milestones={milestones} />
        </TabsContent>

        <TabsContent value="metrics" className="mt-4">
          <StartupMetricsDashboard metrics={metrics} />
        </TabsContent>

        <TabsContent value="experiments" className="mt-4">
          <BusinessExperimentTracker experiments={experiments} channels={channels} />
        </TabsContent>

        <TabsContent value="blockers" className="mt-4">
          <BlockersPanel
            allBlockers={allBlockers}
            tasks={tasks}
            channels={channels}
            milestones={milestones}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MiniStat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <Card className="growth-os-root border-[var(--growth-surface-border)] bg-[var(--growth-surface)]">
      <CardHeader className="pb-1">
        <CardTitle className="text-xs font-medium text-[var(--growth-ink-muted)]">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold tabular-nums text-[var(--growth-ink)]">{value}</p>
        <p className="mt-1 text-[10px] text-muted-foreground">{hint}</p>
      </CardContent>
    </Card>
  );
}

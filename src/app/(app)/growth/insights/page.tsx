import { addDays, format } from "date-fns";
import type { PostgrestError } from "@supabase/supabase-js";

import { GrowthPageHeader } from "@/components/growth/growth-page-header";
import { GrowthPanel, GrowthPanelTitle } from "@/components/growth/growth-panel";
import { requireUser } from "@/lib/auth";
import {
  formatExpectedSlots,
  sumExpectedHabitSlotsPerWeek,
} from "@/lib/habit-cadence";
import { computeGrowthScore } from "@/lib/scoring";

export const dynamic = "force-dynamic";

function assertQueryOk(
  context: string,
  result: { error: PostgrestError | null },
): void {
  if (result.error) {
    throw new Error(`${context}: ${result.error.message} (${result.error.code})`);
  }
}

export default async function GrowthInsightsPage() {
  const { supabase, user } = await requireUser();
  const weekAgo = addDays(new Date(), -7).toISOString();
  const weekStart = format(addDays(new Date(), -7), "yyyy-MM-dd");

  const [
    habitsRes,
    logsWeekRes,
    focusRowsRes,
    activeGoalsRes,
    ideasRes,
    experimentsRes,
  ] = await Promise.all([
    supabase.from("habits").select("id, cadence").eq("user_id", user.id),
    supabase
      .from("habit_logs")
      .select("logged_date")
      .eq("user_id", user.id)
      .gte("logged_date", weekStart),
    supabase
      .from("focus_sessions")
      .select("duration_min, started_at")
      .eq("user_id", user.id)
      .gte("started_at", weekAgo),
    supabase
      .from("goals")
      .select("id, title, status")
      .eq("user_id", user.id),
    supabase
      .from("business_ideas")
      .select("status")
      .eq("user_id", user.id),
    supabase
      .from("experiments")
      .select("id")
      .eq("user_id", user.id),
  ]);

  assertQueryOk("Could not load habits", habitsRes);
  assertQueryOk("Could not load habit logs", logsWeekRes);
  assertQueryOk("Could not load focus sessions", focusRowsRes);
  assertQueryOk("Could not load goals", activeGoalsRes);
  assertQueryOk("Could not load business ideas", ideasRes);
  assertQueryOk("Could not load experiments", experimentsRes);

  const habits = habitsRes.data;
  const logsWeek = logsWeekRes.data;
  const focusRows = focusRowsRes.data;
  const activeGoals = activeGoalsRes.data;
  const ideas = ideasRes.data;
  const experiments = experimentsRes.data;

  const habitCount = habits?.length ?? 0;
  const expected = sumExpectedHabitSlotsPerWeek(habits ?? []);
  const done = logsWeek?.length ?? 0;
  const habitRatio = expected > 0 ? done / expected : 0;
  const focusMin = (focusRows ?? []).reduce(
    (acc, r) => acc + (r.duration_min ?? 0),
    0,
  );
  const goalsActive =
    activeGoals?.filter((g) => g.status === "active").length ?? 0;
  const score = computeGrowthScore({
    habitCompletionRatio: habitRatio,
    focusMinutesWeek: focusMin,
    activeGoals: goalsActive,
  });

  const ideaTally = (ideas ?? []).reduce(
    (acc, i) => {
      acc[i.status] = (acc[i.status] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  return (
    <div className="space-y-10">
      <GrowthPageHeader
        eyebrow="Signals"
        title="Insights"
        description="Apple Health meets Superhuman — a tight read on momentum, not another dashboard to maintain."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <GrowthPanel padding="lg" className="lg:row-span-1">
          <GrowthPanelTitle className="mb-4">Momentum score</GrowthPanelTitle>
          <p className="growth-stat-value text-6xl font-semibold tracking-tighter text-[var(--growth-ink)] md:text-7xl">
            {score}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-[var(--growth-ink-muted)]">
            Weighted blend of habit consistency, deep work minutes, and active
            goals. Tune the formula in code as your season changes.
          </p>
        </GrowthPanel>

        <GrowthPanel padding="lg">
          <GrowthPanelTitle className="mb-4">Habits</GrowthPanelTitle>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--growth-ink-muted)]">Tracked</dt>
              <dd className="font-medium tabular-nums text-[var(--growth-ink)]">
                {habitCount}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--growth-ink-muted)]">Logs (7d)</dt>
              <dd className="font-medium tabular-nums text-[var(--growth-ink)]">
                {done}
                {habitCount ? (
                  <span className="ml-2 text-[var(--growth-ink-muted)]">
                    ~{formatExpectedSlots(expected)} expected (7d, by cadence)
                  </span>
                ) : null}
              </dd>
            </div>
          </dl>
        </GrowthPanel>

        <GrowthPanel padding="lg">
          <GrowthPanelTitle className="mb-4">Deep work</GrowthPanelTitle>
          <p className="growth-stat-value text-4xl font-semibold text-[var(--growth-ink)]">
            {focusMin}
            <span className="ml-2 text-xl font-medium text-[var(--growth-ink-muted)]">
              min
            </span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-[var(--growth-ink-muted)]">
            Pulled from the same <code className="rounded-md bg-[var(--growth-surface)] px-1.5 py-0.5 text-xs">focus_sessions</code> you log in school mode — one timeline for your life.
          </p>
        </GrowthPanel>

        <GrowthPanel padding="lg">
          <GrowthPanelTitle className="mb-4">Goals & ideas</GrowthPanelTitle>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--growth-ink-muted)]">Active goals</dt>
              <dd className="font-medium text-[var(--growth-ink)]">{goalsActive}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--growth-ink-muted)]">Ideas</dt>
              <dd className="text-right text-[var(--growth-ink)]">
                {Object.keys(ideaTally).length
                  ? Object.entries(ideaTally)
                      .map(([k, v]) => `${k}: ${v}`)
                      .join(" · ")
                  : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--growth-ink-muted)]">Experiments</dt>
              <dd className="font-medium text-[var(--growth-ink)]">
                {experiments?.length ?? 0}
              </dd>
            </div>
          </dl>
        </GrowthPanel>
      </div>
    </div>
  );
}

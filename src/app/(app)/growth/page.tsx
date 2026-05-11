import Link from "next/link";
import { addDays, format } from "date-fns";
import { ArrowRight, Sparkles } from "lucide-react";

import { GrowthLinkPill } from "@/components/growth/growth-link-pill";
import { GrowthPageHeader } from "@/components/growth/growth-page-header";
import { GrowthPanel } from "@/components/growth/growth-panel";
import { GrowthStatCard, GrowthStatGrid } from "@/components/growth/growth-stat";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { sumExpectedHabitSlotsPerWeek } from "@/lib/habit-cadence";
import { computeGrowthScore } from "@/lib/scoring";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function GrowthDashboardPage() {
  const { supabase, user } = await requireUser();
  const weekAgo = addDays(new Date(), -7).toISOString();
  const today = format(new Date(), "yyyy-MM-dd");
  const dayLabel = format(new Date(), "EEEE, MMMM d");

  const [
    { data: habits },
    { data: logsWeek },
    { data: focusRows },
    { data: goals },
    { data: captures },
  ] = await Promise.all([
    supabase.from("habits").select("id, cadence").eq("user_id", user.id),
    supabase
      .from("habit_logs")
      .select("id")
      .eq("user_id", user.id)
      .gte("logged_date", format(addDays(new Date(), -7), "yyyy-MM-dd")),
    supabase
      .from("focus_sessions")
      .select("duration_min")
      .eq("user_id", user.id)
      .gte("started_at", weekAgo),
    supabase
      .from("goals")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "active"),
    supabase
      .from("capture_items")
      .select("id")
      .eq("user_id", user.id)
      .eq("archived", false),
  ]);

  const habitCount = habits?.length ?? 0;
  const expected = sumExpectedHabitSlotsPerWeek(habits ?? []);
  const done = logsWeek?.length ?? 0;
  const habitRatio = expected > 0 ? done / expected : 0;
  const focusMin = (focusRows ?? []).reduce(
    (acc, r) => acc + (r.duration_min ?? 0),
    0,
  );
  const score = computeGrowthScore({
    habitCompletionRatio: habitRatio,
    focusMinutesWeek: focusMin,
    activeGoals: goals?.length ?? 0,
  });

  const links = [
    { href: "/growth/habits", label: "Habits" },
    { href: "/growth/goals", label: "Goals" },
    { href: "/growth/capture", label: "Capture" },
    { href: "/growth/review", label: "Weekly review" },
    { href: "/focus", label: "Deep work" },
    { href: "/growth/insights", label: "Insights" },
  ] as const;

  return (
    <div className="space-y-10 md:space-y-12">
      <GrowthPageHeader
        eyebrow={dayLabel}
        title="Your operating rhythm"
        description="A calm command center for habits, focus, and reflection — designed to reward consistency without the noise."
        actions={
          <Link
            href="/growth/insights"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "rounded-full border-[var(--growth-surface-border)] bg-[var(--growth-surface)] px-4 text-[var(--growth-ink)] shadow-sm backdrop-blur-sm",
            )}
          >
            <Sparkles className="size-3.5 opacity-80" />
            View insights
          </Link>
        }
      />

      <GrowthStatGrid>
        <GrowthStatCard
          label="Momentum score"
          value={score}
          hint="Blend of habits, deep work, and active goals over 7 days."
        />
        <GrowthStatCard
          label="Habit rhythm"
          value={habitCount ? `${Math.round(habitRatio * 100)}%` : "—"}
          hint={
            habitCount
              ? "Check-ins vs. expected slots from each habit’s frequency (7d)."
              : "Add habits to unlock this signal."
          }
        />
        <GrowthStatCard
          label="Focus minutes"
          value={focusMin}
          hint="From your logged deep work sessions this week."
        />
      </GrowthStatGrid>

      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--growth-ink-muted)]">
          Continue
        </p>
        <div className="flex flex-wrap gap-2">
          {links.map((l) => (
            <GrowthLinkPill key={l.href} href={l.href}>
              {l.label}
              <ArrowRight className="ml-1 size-3.5 opacity-50" />
            </GrowthLinkPill>
          ))}
        </div>
      </div>

      <GrowthPanel padding="md" className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-[var(--growth-ink-muted)]">
          <span className="font-medium text-[var(--growth-ink)]">Today</span>
          <span className="mx-2 text-[var(--growth-surface-border)]">·</span>
          {today}
        </p>
        <p className="text-sm text-[var(--growth-ink-muted)]">
          <span className="font-medium text-[var(--growth-ink)]">Inbox</span>
          <span className="mx-2 text-[var(--growth-surface-border)]">·</span>
          {captures?.length ?? 0} open
          {captures?.length ? (
            <Link
              href="/growth/capture"
              className="ml-2 text-[var(--growth-ring)] underline-offset-4 hover:underline"
            >
              Review
            </Link>
          ) : null}
        </p>
      </GrowthPanel>
    </div>
  );
}

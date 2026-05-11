import Link from "next/link";
import { notFound } from "next/navigation";

import { PlanDisclaimer } from "@/components/training/safety/plan-disclaimer";
import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

import { ApplyWeekButton } from "./apply-week-button";

const WEEK_FIELDS = [
  { key: "week_index", label: "Week #", type: "number" as const },
  {
    key: "phase",
    label: "Phase",
    type: "select" as const,
    options: [
      { value: "base", label: "Base" },
      { value: "build", label: "Build" },
      { value: "peak", label: "Peak" },
      { value: "taper", label: "Taper" },
      { value: "recovery", label: "Recovery" },
    ],
  },
  { key: "target_swim_hours", label: "Target swim (h)", type: "number" as const },
  { key: "target_bike_hours", label: "Target bike (h)", type: "number" as const },
  { key: "target_run_hours", label: "Target run (h)", type: "number" as const },
  { key: "target_strength_sessions", label: "Strength sessions", type: "number" as const },
  { key: "notes", label: "Week notes", type: "textarea" as const },
];

const SESSION_FIELDS = [
  {
    key: "sport",
    label: "Sport",
    type: "select" as const,
    options: [
      { value: "swim", label: "Swim" },
      { value: "bike", label: "Bike" },
      { value: "run", label: "Run" },
      { value: "strength", label: "Strength" },
      { value: "mobility", label: "Mobility" },
      { value: "rest", label: "Rest" },
    ],
  },
  { key: "session_type", label: "Session type", type: "text" as const },
  { key: "day_of_week", label: "Day (0=Sun … 6=Sat)", type: "number" as const },
  { key: "target_duration_minutes", label: "Duration (min)", type: "number" as const },
  { key: "target_distance_km", label: "Distance (km)", type: "number" as const },
  { key: "notes", label: "Notes", type: "textarea" as const },
  { key: "sort_order", label: "Sort order", type: "number" as const },
];

export default async function IronmanPlanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, user } = await requireUser();

  const { data: plan } = await supabase
    .from("training_plans")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!plan) notFound();

  const { data: weeks } = await supabase
    .from("training_weeks")
    .select("*")
    .eq("plan_id", id)
    .eq("user_id", user.id)
    .order("week_index");

  const weekIds = (weeks ?? []).map((w) => w.id);
  const { data: allSessions } =
    weekIds.length > 0
      ? await supabase
          .from("training_sessions")
          .select("*")
          .eq("user_id", user.id)
          .in("week_id", weekIds)
          .order("sort_order")
      : { data: [] };

  const sessionsByWeek = new Map<string, Record<string, unknown>[]>();
  for (const s of allSessions ?? []) {
    const wid = s.week_id as string;
    const arr = sessionsByWeek.get(wid) ?? [];
    arr.push(s as Record<string, unknown>);
    sessionsByWeek.set(wid, arr);
  }

  return (
    <div className="space-y-8">
      <div>
        <Link href={`${IM}/plans`} className="text-primary text-sm underline">
          All plans
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{plan.name}</h1>
        <p className="text-muted-foreground text-sm">
          Start date: {plan.start_date ?? "Not set"} · Disclaimer acknowledged:{" "}
          {plan.disclaimer_ack ? "yes" : "no"}
        </p>
      </div>
      <PlanDisclaimer />

      <SimpleCrudPage
        title="Training weeks"
        description="Add weeks in order (1 = first week of plan). Keep phases conservative — adjust with recovery."
        table="training_weeks"
        rows={(weeks ?? []) as Record<string, unknown>[]}
        fields={WEEK_FIELDS}
        revalidatePaths={[`${IM}/plans/${id}`, `${IM}/plans`]}
        fixedValues={{ plan_id: id }}
      />

      {(weeks ?? []).map((w) => (
        <div key={w.id} className="space-y-2 border-t pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">
              Week {w.week_index} · {w.phase}
            </h2>
            <ApplyWeekButton weekId={w.id} />
          </div>
          <SimpleCrudPage
            title={`Sessions — week ${w.week_index}`}
            table="training_sessions"
            rows={sessionsByWeek.get(w.id) ?? []}
            fields={SESSION_FIELDS}
            revalidatePaths={[`${IM}/plans/${id}`, `${IM}/plans`, `${IM}/calendar`]}
            fixedValues={{ week_id: w.id }}
          />
        </div>
      ))}

      {(weeks ?? []).length === 0 ? (
        <p className="text-muted-foreground text-sm">
          Add at least one week above, then add sessions for each week.
        </p>
      ) : null}
    </div>
  );
}

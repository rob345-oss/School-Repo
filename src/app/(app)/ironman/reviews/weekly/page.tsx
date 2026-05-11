import { endOfWeek, format, startOfWeek } from "date-fns";

import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";
import { sumWeeklyVolumeHours } from "@/lib/training-metrics";

const FIELDS = [
  { key: "week_start", label: "Week starts (Monday)", type: "date" as const },
  { key: "biggest_win", label: "Biggest win", type: "textarea" as const },
  { key: "biggest_challenge", label: "Biggest challenge", type: "textarea" as const },
  { key: "recovery_notes", label: "Recovery notes", type: "textarea" as const },
  { key: "next_week_focus", label: "Next week focus", type: "textarea" as const },
];

export default async function IronmanWeeklyReviewPage() {
  const { supabase, user } = await requireUser();

  const monday = startOfWeek(new Date(), { weekStartsOn: 1 });
  const sunday = endOfWeek(new Date(), { weekStartsOn: 1 });
  const from = format(monday, "yyyy-MM-dd");
  const to = format(sunday, "yyyy-MM-dd");

  const { data: weekWorkouts } = await supabase
    .from("workouts")
    .select(
      "status, sport_type, scheduled_date, actual_duration_minutes, planned_duration_minutes",
    )
    .eq("user_id", user.id)
    .gte("scheduled_date", from)
    .lte("scheduled_date", to);

  const list = weekWorkouts ?? [];
  const completed = list.filter((w) => w.status === "completed");
  const skipped = list.filter((w) => w.status === "skipped");
  const hours = sumWeeklyVolumeHours(
    list as Parameters<typeof sumWeeklyVolumeHours>[0],
    monday,
  );

  const { data: rows } = await supabase
    .from("weekly_reviews")
    .select("*")
    .eq("user_id", user.id)
    .order("week_start", { ascending: false })
    .limit(12);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Weekly review</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Snapshot of this week plus saved reflections. Not a substitute for a coach debrief.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">This week (auto summary)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-sm">
          <p>
            <span className="text-muted-foreground">Completed sessions:</span>{" "}
            {completed.length}
          </p>
          <p>
            <span className="text-muted-foreground">Skipped:</span> {skipped.length}
          </p>
          <p>
            <span className="text-muted-foreground">Approx. training hours:</span>{" "}
            {hours.toFixed(1)} h
          </p>
          <p className="text-muted-foreground pt-2 text-xs">
            Use the form below to capture narrative — biggest win, challenge, and next focus.
          </p>
        </CardContent>
      </Card>

      <SimpleCrudPage
        title="Saved weekly reviews"
        table="weekly_reviews"
        rows={(rows ?? []) as Record<string, unknown>[]}
        fields={FIELDS}
        revalidatePaths={[`${IM}/reviews/weekly`]}
      />
    </div>
  );
}

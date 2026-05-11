import { addWeeks, format, startOfWeek } from "date-fns";

import {
  VolumeCharts,
  type WeekAgg,
} from "@/components/training/charts/volume-charts";
import { requireUser } from "@/lib/auth";
import { trainingStreakDays } from "@/lib/training-metrics";

type W = {
  scheduled_date: string;
  sport_type: string;
  status: string;
  actual_distance_km: number | null;
  planned_distance_km: number | null;
  actual_duration_minutes: number | null;
  planned_duration_minutes: number | null;
};

function distanceKm(w: W): number {
  if (w.status === "completed" && w.actual_distance_km != null)
    return Number(w.actual_distance_km);
  if (w.planned_distance_km != null) return Number(w.planned_distance_km);
  return 0;
}

function durationMin(w: W): number {
  if (w.status === "completed" && w.actual_duration_minutes)
    return w.actual_duration_minutes;
  if (w.planned_duration_minutes) return w.planned_duration_minutes;
  return 0;
}

function aggregateWeek(rows: W[], weekStart: Date): WeekAgg {
  const end = addWeeks(weekStart, 1);
  const inWeek = rows.filter((r) => {
    const d = new Date(r.scheduled_date + "T12:00:00");
    return d >= weekStart && d < end && r.sport_type !== "rest";
  });

  let swim_km = 0;
  let bike_km = 0;
  let run_km = 0;
  let minutes = 0;
  let longest_swim = 0;
  let longest_bike = 0;
  let longest_run = 0;

  for (const r of inWeek) {
    const km = distanceKm(r);
    minutes += durationMin(r);
    if (r.sport_type === "swim") {
      swim_km += km;
      longest_swim = Math.max(longest_swim, km);
    }
    if (r.sport_type === "bike") {
      bike_km += km;
      longest_bike = Math.max(longest_bike, km);
    }
    if (r.sport_type === "run") {
      run_km += km;
      longest_run = Math.max(longest_run, km);
    }
  }

  return {
    label: format(weekStart, "MMM d"),
    swim_km,
    bike_km,
    run_km,
    hours: minutes / 60,
    longest_swim,
    longest_bike,
    longest_run,
  };
}

export default async function IronmanAnalyticsPage() {
  const { supabase, user } = await requireUser();

  const monday = startOfWeek(new Date(), { weekStartsOn: 1 });
  const fetchFrom = addWeeks(monday, -12);

  const { data: raw } = await supabase
    .from("workouts")
    .select(
      "scheduled_date,sport_type,status,actual_distance_km,planned_distance_km,actual_duration_minutes,planned_duration_minutes",
    )
    .eq("user_id", user.id)
    .gte("scheduled_date", format(fetchFrom, "yyyy-MM-dd"));

  const rows = (raw ?? []) as W[];

  const weeks: WeekAgg[] = [];
  for (let i = 7; i >= 0; i--) {
    weeks.push(aggregateWeek(rows, addWeeks(monday, -i)));
  }

  const streak = trainingStreakDays(
    rows.filter((r) => r.status === "completed").map((r) => r.scheduled_date),
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Volume & trends</h1>
        <p className="text-muted-foreground text-sm">
          Charts are informational. Big jumps in weekly hours can increase injury
          risk — consider recovery and professional guidance.
        </p>
      </div>
      <VolumeCharts weeks={weeks} streak={streak} />
    </div>
  );
}

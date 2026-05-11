import type { Workout } from "@/lib/types/training";

/** Informational only — not medical advice */
export const VOLUME_SPIKE_THRESHOLD = 0.18;

export function sumWeeklyVolumeHours(
  workouts: Pick<
    Workout,
    | "status"
    | "sport_type"
    | "actual_duration_minutes"
    | "planned_duration_minutes"
    | "scheduled_date"
  >[],
  weekStart: Date,
): number {
  const end = new Date(weekStart);
  end.setDate(end.getDate() + 7);
  let minutes = 0;
  for (const w of workouts) {
    const d = new Date(w.scheduled_date + "T12:00:00");
    if (d < weekStart || d >= end) continue;
    if (w.status === "completed" && w.actual_duration_minutes) {
      minutes += w.actual_duration_minutes;
    } else if (
      w.status === "planned" &&
      w.sport_type !== "rest" &&
      w.planned_duration_minutes
    ) {
      minutes += w.planned_duration_minutes;
    }
  }
  return minutes / 60;
}

export function detectVolumeSpikeWeeeks(recentWeeksHours: number[]): boolean {
  if (recentWeeksHours.length < 2) return false;
  const current = recentWeeksHours[recentWeeksHours.length - 1]!;
  const prevAvg =
    recentWeeksHours.slice(0, -1).reduce((a, b) => a + b, 0) /
    (recentWeeksHours.length - 1);
  if (prevAvg <= 0) return false;
  return (current - prevAvg) / prevAvg >= VOLUME_SPIKE_THRESHOLD;
}

export function trainingStreakDays(completedDates: string[]): number {
  const days = new Set(completedDates.map((s) => s.slice(0, 10)));
  if (days.size === 0) return 0;
  let streak = 0;
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  let cursor = new Date(today);
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
    if (streak > 3650) break;
  }
  return streak;
}

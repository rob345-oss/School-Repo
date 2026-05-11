export const HABIT_CADENCES = ["daily", "weekly", "monthly", "yearly"] as const;
export type HabitCadence = (typeof HABIT_CADENCES)[number];

const LABELS: Record<HabitCadence, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
  yearly: "Yearly",
};

export function parseHabitCadence(raw: string | null | undefined): HabitCadence {
  const v = String(raw ?? "").toLowerCase();
  if ((HABIT_CADENCES as readonly string[]).includes(v)) return v as HabitCadence;
  return "daily";
}

export function habitCadenceLabel(c: HabitCadence): string {
  return LABELS[c];
}

/** Expected log slots in a rolling 7-day window for one habit at this cadence. */
export function expectedHabitSlotsPerWeek(cadence: HabitCadence): number {
  switch (cadence) {
    case "daily":
      return 7;
    case "weekly":
      return 1;
    case "monthly":
      return 7 / 30;
    case "yearly":
      return 7 / 365;
    default:
      return 7;
  }
}

export function sumExpectedHabitSlotsPerWeek(
  habits: { cadence: string }[],
): number {
  return habits.reduce(
    (sum, h) => sum + expectedHabitSlotsPerWeek(parseHabitCadence(h.cadence)),
    0,
  );
}

export function formatExpectedSlots(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(1);
}

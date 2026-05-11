import Link from "next/link";
import { differenceInCalendarDays, parseISO } from "date-fns";

import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

const FIELDS = [
  { key: "name", label: "Race name", type: "text" as const },
  { key: "race_date", label: "Race date", type: "date" as const },
  { key: "location", label: "Location", type: "text" as const },
  { key: "travel_start", label: "Travel start", type: "date" as const },
  { key: "travel_end", label: "Travel end", type: "date" as const },
  { key: "taper_start", label: "Taper start", type: "date" as const },
  {
    key: "current_phase",
    label: "Current phase",
    type: "select" as const,
    options: [
      { value: "base", label: "Base" },
      { value: "build", label: "Build" },
      { value: "peak", label: "Peak" },
      { value: "taper", label: "Taper" },
      { value: "recovery", label: "Recovery" },
    ],
  },
  {
    key: "milestones",
    label: "Milestones (JSON array)",
    type: "textarea" as const,
    placeholder: '[{"label":"Test event","date":"2026-06-01"}]',
  },
  { key: "long_workout_goals", label: "Long workout goals", type: "textarea" as const },
  { key: "gear_deadlines", label: "Gear deadlines", type: "textarea" as const },
  { key: "travel_notes", label: "Travel notes", type: "textarea" as const },
  { key: "morning_of_notes", label: "Morning-of notes", type: "textarea" as const },
];

export default async function IronmanRacePage() {
  const { supabase, user } = await requireUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("active_race_id")
    .eq("id", user.id)
    .maybeSingle();

  const { data: rows } = await supabase
    .from("races")
    .select("*")
    .eq("user_id", user.id)
    .order("race_date", { ascending: true });

  const active = rows?.find((r) => r.id === profile?.active_race_id) ?? rows?.[0];
  let days: number | null = null;
  if (active?.race_date) {
    days = differenceInCalendarDays(parseISO(active.race_date), new Date());
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Race timeline</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Countdown and key dates. Set your active race in{" "}
          <Link href={`${IM}/settings`} className="text-primary underline">
            Settings
          </Link>
          .
        </p>
      </div>

      {active ? (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-lg">{active.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-3xl font-bold tabular-nums">
              {days !== null ? days : "—"}{" "}
              <span className="text-base font-normal text-muted-foreground">
                days to race
              </span>
            </p>
            <p>Race date: {active.race_date}</p>
            {active.taper_start ? <p>Taper starts: {active.taper_start}</p> : null}
            {active.travel_start ? <p>Travel: {active.travel_start}</p> : null}
            {active.gear_deadlines ? (
              <p className="text-muted-foreground">Gear: {active.gear_deadlines}</p>
            ) : null}
            {active.long_workout_goals ? (
              <p className="text-muted-foreground">
                Long sessions: {active.long_workout_goals}
              </p>
            ) : null}
          </CardContent>
        </Card>
      ) : (
        <p className="text-muted-foreground text-sm">Add a race below to see countdown.</p>
      )}

      <SimpleCrudPage
        title="Your races"
        description="Create one row per goal race. Use checklists and plans against the same race."
        table="races"
        rows={(rows ?? []) as Record<string, unknown>[]}
        fields={FIELDS}
        revalidatePaths={[`${IM}/race`, `${IM}/checklists`, `${IM}/settings`]}
        jsonKeys={["milestones"]}
      />
    </div>
  );
}

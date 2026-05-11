import Link from "next/link";
import {
  addDays,
  differenceInCalendarDays,
  endOfWeek,
  format,
  startOfWeek,
} from "date-fns";
import { CalendarDays, Flame, Target } from "lucide-react";

import { InjuryAlertCard } from "@/components/training/safety/injury-alert-card";
import { VolumeWarningBanner } from "@/components/training/safety/volume-warning-banner";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";
import {
  detectVolumeSpikeWeeeks,
  sumWeeklyVolumeHours,
  trainingStreakDays,
} from "@/lib/training-metrics";

function sportAccentClass(sport: string) {
  const s = sport.toLowerCase();
  if (s === "swim" || s.includes("swim")) {
    return "border-l-cyan-500 bg-cyan-500/[0.06] dark:bg-cyan-500/10";
  }
  if (s === "bike" || s.includes("bike") || s.includes("cycle")) {
    return "border-l-violet-500 bg-violet-500/[0.06] dark:bg-violet-500/10";
  }
  if (s === "run" || s.includes("run")) {
    return "border-l-orange-500 bg-orange-500/[0.06] dark:bg-orange-500/10";
  }
  return "border-l-muted-foreground/40 bg-muted/30";
}

export default async function IronmanDashboardPage() {
  const { supabase, user } = await requireUser();

  const today = format(new Date(), "yyyy-MM-dd");
  const ws = startOfWeek(new Date(), { weekStartsOn: 1 });
  const we = endOfWeek(new Date(), { weekStartsOn: 1 });

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  let activeRace: {
    name: string;
    race_date: string;
    id: string;
  } | null = null;
  if (profile?.active_race_id) {
    const { data } = await supabase
      .from("races")
      .select("id,name,race_date")
      .eq("id", profile.active_race_id)
      .maybeSingle();
    activeRace = data;
  }

  const [
    { data: todayW },
    { data: weekW },
    { data: upcoming },
    { data: notes },
    { data: allForMetrics },
    { data: injuries },
  ] = await Promise.all([
    supabase
      .from("workouts")
      .select("*")
      .eq("user_id", user.id)
      .eq("scheduled_date", today)
      .order("start_time"),
    supabase
      .from("workouts")
      .select("*")
      .eq("user_id", user.id)
      .gte("scheduled_date", format(ws, "yyyy-MM-dd"))
      .lte("scheduled_date", format(we, "yyyy-MM-dd"))
      .order("scheduled_date"),
    supabase
      .from("workouts")
      .select("*")
      .eq("user_id", user.id)
      .gte("scheduled_date", today)
      .order("scheduled_date", { ascending: true })
      .limit(6),
    supabase
      .from("notes")
      .select("id,title,updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(4),
    supabase
      .from("workouts")
      .select(
        "status, sport_type, scheduled_date, actual_duration_minutes, planned_duration_minutes",
      )
      .eq("user_id", user.id)
      .gte("scheduled_date", format(addDays(ws, -28), "yyyy-MM-dd")),
    supabase
      .from("injury_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("logged_at", { ascending: false })
      .limit(20),
  ]);

  const weeksHours: number[] = [];
  for (let i = 3; i >= 0; i--) {
    const start = addDays(ws, -i * 7);
    weeksHours.push(sumWeeklyVolumeHours(allForMetrics ?? [], start));
  }
  const volumeSpike = detectVolumeSpikeWeeeks(weeksHours);
  const completedDates = (allForMetrics ?? [])
    .filter((w) => w.status === "completed")
    .map((w) => w.scheduled_date);
  const streak = trainingStreakDays(completedDates);

  const injurySevere = (injuries ?? []).some((i) => Number(i.severity) >= 8);
  const locations = (injuries ?? []).map((i) =>
    (i.pain_location as string).toLowerCase(),
  );
  const recurring =
    locations.length >= 3 &&
    Object.values(
      locations.slice(0, 10).reduce<Record<string, number>>((acc, l) => {
        acc[l] = (acc[l] ?? 0) + 1;
        return acc;
      }, {}),
    ).some((c) => c >= 3);

  const weekPlanned = (weekW ?? []).length;
  const weekDone = (weekW ?? []).filter((w) => w.status === "completed").length;
  const daysToRace = activeRace
    ? differenceInCalendarDays(new Date(activeRace.race_date), new Date())
    : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[var(--im-ink-muted)] mb-1 text-[11px] font-semibold uppercase tracking-[0.2em]">
            Command center
          </p>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">
            Welcome back{profile?.display_name ? `, ${profile.display_name}` : ""}.
            Consistency over hero days — organize, reflect, stay safe.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`${IM}/workouts/new`}
            className={cn(buttonVariants({ size: "sm" }))}
          >
            Log workout
          </Link>
          <Link
            href={`${IM}/notes?new=1`}
            className={cn(buttonVariants({ size: "sm", variant: "secondary" }))}
          >
            Add note
          </Link>
          <Link
            href={`${IM}/gear?new=1`}
            className={cn(buttonVariants({ size: "sm", variant: "secondary" }))}
          >
            Add gear
          </Link>
          <Link
            href={`${IM}/nutrition?new=1`}
            className={cn(buttonVariants({ size: "sm", variant: "secondary" }))}
          >
            Add meal
          </Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="ironman-panel-surface flex items-start gap-3 rounded-2xl p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/15 text-orange-700 dark:text-orange-300">
            <Flame className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[var(--im-ink-muted)] text-xs font-medium">
              Streak
            </p>
            <p className="text-[var(--im-ink)] mt-0.5 text-2xl font-semibold tabular-nums tracking-tight">
              {streak}
              <span className="text-muted-foreground text-base font-normal">
                {" "}
                day{streak === 1 ? "" : "s"}
              </span>
            </p>
          </div>
        </div>
        <div className="ironman-panel-surface flex items-start gap-3 rounded-2xl p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/15 text-cyan-800 dark:text-cyan-300">
            <CalendarDays className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[var(--im-ink-muted)] text-xs font-medium">
              This week
            </p>
            <p className="text-[var(--im-ink)] mt-0.5 text-2xl font-semibold tabular-nums tracking-tight">
              {weekDone}
              <span className="text-muted-foreground text-base font-normal">
                /{weekPlanned || "0"}
              </span>
            </p>
            <p className="text-muted-foreground mt-0.5 text-xs">sessions done</p>
          </div>
        </div>
        <div className="ironman-panel-surface flex items-start gap-3 rounded-2xl p-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-fuchsia-500/15 text-violet-800 dark:text-violet-300">
            <Target className="size-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[var(--im-ink-muted)] text-xs font-medium">
              Race
            </p>
            {activeRace && daysToRace != null ? (
              <>
                <p className="text-[var(--im-ink)] mt-0.5 text-2xl font-semibold tabular-nums tracking-tight">
                  {daysToRace > 0 ? (
                    <>
                      {daysToRace}
                      <span className="text-muted-foreground text-base font-normal">
                        {" "}
                        days out
                      </span>
                    </>
                  ) : daysToRace === 0 ? (
                    <span className="text-lg font-semibold">Race day</span>
                  ) : (
                    <>
                      {Math.abs(daysToRace)}
                      <span className="text-muted-foreground text-base font-normal">
                        {" "}
                        days ago
                      </span>
                    </>
                  )}
                </p>
                <Link
                  href={`${IM}/race`}
                  className="text-primary mt-0.5 block truncate text-xs font-medium underline-offset-4 hover:underline"
                >
                  {activeRace.name}
                </Link>
              </>
            ) : (
              <p className="text-muted-foreground mt-1 text-sm">
                <Link
                  href={`${IM}/race`}
                  className="text-primary font-medium underline-offset-4 hover:underline"
                >
                  Add a race
                </Link>{" "}
                for countdown.
              </p>
            )}
          </div>
        </div>
      </div>

      <VolumeWarningBanner show={volumeSpike} />
      <InjuryAlertCard severe={injurySevere} recurring={recurring} />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Today&apos;s workouts</CardTitle>
            <CardDescription>{format(new Date(), "EEEE, MMM d")}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {(todayW ?? []).length === 0 ? (
              <p className="text-muted-foreground">
                Nothing scheduled — optional rest or easy movement.
              </p>
            ) : (
              (todayW ?? []).map((w) => (
                <div
                  key={w.id}
                  className={cn(
                    "flex items-center justify-between rounded-md border border-l-4 px-3 py-2",
                    sportAccentClass(String(w.sport_type)),
                  )}
                >
                  <div>
                    <p className="font-medium capitalize">{w.sport_type}</p>
                    <p className="text-muted-foreground text-xs">
                      {w.start_time?.slice(0, 5) ?? "Time TBD"} · {w.status}
                    </p>
                  </div>
                  <Link
                    href={`${IM}/workouts/${w.id}`}
                    className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
                  >
                    Open
                  </Link>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">This week</CardTitle>
            <CardDescription>
              {format(ws, "MMM d")} – {format(we, "MMM d")} · streak {streak}{" "}
              day{streak === 1 ? "" : "s"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              Sessions logged:{" "}
              <span className="text-foreground font-medium">
                {(weekW ?? []).filter((w) => w.status === "completed").length}
              </span>{" "}
              completed / {(weekW ?? []).length} planned
            </p>
            <div className="flex flex-wrap gap-1">
              {(weekW ?? []).slice(0, 8).map((w) => (
                <Badge key={w.id} variant="outline" className="capitalize">
                  {w.scheduled_date.slice(5)} {w.sport_type}
                </Badge>
              ))}
            </div>
            <Link
              href={`${IM}/calendar`}
              className={cn(
                buttonVariants({ variant: "link", size: "sm" }),
                "h-auto p-0",
              )}
            >
              Open calendar
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Training phase</CardTitle>
            <CardDescription>From your profile &amp; race</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p className="font-medium">
              {profile?.current_training_phase ?? "Set your phase in settings"}
            </p>
            {activeRace ? (
              <p className="text-muted-foreground">
                Target race:{" "}
                <Link href={`${IM}/race`} className="text-primary underline">
                  {activeRace.name}
                </Link>{" "}
                · {activeRace.race_date}
              </p>
            ) : (
              <p className="text-muted-foreground">
                <Link href={`${IM}/race`} className="text-primary underline">
                  Add a race
                </Link>{" "}
                for countdown & milestones.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {(upcoming ?? []).map((w) => (
              <div
                key={w.id}
                className="flex justify-between gap-2 border-b pb-2 last:border-0"
              >
                <span className="capitalize">{w.sport_type}</span>
                <span className="text-muted-foreground">
                  {w.scheduled_date}{" "}
                  {w.start_time ? `· ${w.start_time.slice(0, 5)}` : ""}
                </span>
              </div>
            ))}
            {(upcoming ?? []).length === 0 ? (
              <p className="text-muted-foreground">No upcoming items.</p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent notes</CardTitle>
            <Link
              href={`${IM}/notes`}
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              All
            </Link>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {(notes ?? []).map((n) => (
              <Link
                key={n.id}
                href={`${IM}/notes#${n.id}`}
                className="hover:bg-muted/60 block rounded-md border px-3 py-2"
              >
                <p className="line-clamp-1 font-medium">{n.title}</p>
                <p className="text-muted-foreground text-xs">
                  {format(new Date(n.updated_at), "PP")}
                </p>
              </Link>
            ))}
            {(notes ?? []).length === 0 ? (
              <p className="text-muted-foreground">No notes yet.</p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

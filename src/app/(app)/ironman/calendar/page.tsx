import Link from "next/link";
import { addMonths, format, subMonths } from "date-fns";

import { TrainingCalendar } from "@/components/training/calendar/training-calendar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

export default async function IronmanCalendarPage() {
  const { supabase, user } = await requireUser();

  const from = format(subMonths(new Date(), 1), "yyyy-MM-dd");
  const to = format(addMonths(new Date(), 2), "yyyy-MM-dd");

  const { data: workouts } = await supabase
    .from("workouts")
    .select(
      "id,sport_type,scheduled_date,start_time,status,planned_duration_minutes,notes",
    )
    .eq("user_id", user.id)
    .gte("scheduled_date", from)
    .lte("scheduled_date", to)
    .order("scheduled_date");

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Training calendar</h1>
          <p className="text-muted-foreground text-sm">
            Drag sessions to reschedule. Click an event to log or edit. Rest days
            are first-class.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`${IM}/workouts/new`}
            className={cn(buttonVariants())}
          >
            Add workout
          </Link>
        </div>
      </div>
      <TrainingCalendar workouts={workouts ?? []} />
    </div>
  );
}

import Link from "next/link";
import { format } from "date-fns";

import { WorkoutForm } from "@/components/training/workouts/workout-form";
import { IM } from "@/lib/ironman-paths";

export default async function NewWorkoutPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const sp = await searchParams;
  const date = sp.date ?? format(new Date(), "yyyy-MM-dd");
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Log workout</h1>
        <p className="text-muted-foreground text-sm">
          Capture the plan and what you actually did.{" "}
          <Link href={`${IM}/calendar`} className="text-primary underline">
            Back to calendar
          </Link>
        </p>
      </div>
      <WorkoutForm
        workout={{
          scheduled_date: date,
          sport_type: "run",
          status: "planned",
        }}
      />
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";

import { WorkoutForm } from "@/components/training/workouts/workout-form";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

import { DeleteWorkoutButton } from "./delete-button";
import { DuplicateWorkoutButton } from "./duplicate-button";

export default async function WorkoutDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, user } = await requireUser();

  const { data: workout } = await supabase
    .from("workouts")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!workout) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight capitalize">
            {workout.sport_type} · {workout.scheduled_date}
          </h1>
          <p className="text-muted-foreground text-sm">
            <Link href={`${IM}/calendar`} className="text-primary underline">
              Calendar
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <DuplicateWorkoutButton id={workout.id} scheduledDate={workout.scheduled_date} />
          <DeleteWorkoutButton id={workout.id} />
        </div>
      </div>
      <WorkoutForm workout={workout} />
    </div>
  );
}

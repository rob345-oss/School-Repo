import { addDays, format } from "date-fns";

import { GrowthPageHeader } from "@/components/growth/growth-page-header";
import { requireUser } from "@/lib/auth";
import { HabitsClient } from "./habits-client";

export const dynamic = "force-dynamic";

export default async function GrowthHabitsPage() {
  const { supabase, user } = await requireUser();
  const now = new Date();
  const today = format(now, "yyyy-MM-dd");
  const logsSince = format(addDays(now, -14), "yyyy-MM-dd");

  const [{ data: habits }, { data: logs }] = await Promise.all([
    supabase
      .from("habits")
      .select("id, name, cadence")
      .eq("user_id", user.id)
      .order("created_at"),
    supabase
      .from("habit_logs")
      .select("habit_id, logged_date")
      .eq("user_id", user.id)
      .gte("logged_date", logsSince),
  ]);

  return (
    <div>
      <GrowthPageHeader
        eyebrow="Consistency"
        title="Habits"
        description="Log today in one tap. Keep the bar low and the streak honest — this is your Apple Health moment, without the clutter."
      />
      <HabitsClient
        habits={habits ?? []}
        logs={logs ?? []}
        today={today}
      />
    </div>
  );
}

import {
  addMonths,
  endOfDay,
  endOfMonth,
  startOfDay,
  startOfMonth,
  subMonths,
} from "date-fns";

import { requireUser } from "@/lib/auth";

import { GrowthCalendarClient } from "@/components/growth/growth-calendar-client";

export const dynamic = "force-dynamic";

export default async function GrowthCalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ create?: string }>;
}) {
  const sp = await searchParams;
  const autoOpenCreate = sp.create === "1";
  const { supabase, user } = await requireUser();
  const now = new Date();
  const rangeStart = startOfDay(subMonths(startOfMonth(now), 18));
  const rangeEnd = endOfDay(addMonths(endOfMonth(now), 18));

  const rangeStartIso = rangeStart.toISOString();
  const rangeEndIso = rangeEnd.toISOString();

  const [{ data: staticEvents }, { data: recurringEvents }] = await Promise.all([
    supabase
      .from("calendar_events")
      .select("*")
      .eq("user_id", user.id)
      .is("class_id", null)
      .is("rrule", null)
      .gte("start_at", rangeStartIso)
      .lte("start_at", rangeEndIso)
      .order("start_at"),
    supabase
      .from("calendar_events")
      .select("*")
      .eq("user_id", user.id)
      .is("class_id", null)
      .not("rrule", "is", null)
      .lte("start_at", rangeEndIso)
      .order("start_at"),
  ]);

  const byId = new Map<string, NonNullable<typeof staticEvents>[number]>();
  for (const e of staticEvents ?? []) byId.set(e.id, e);
  for (const e of recurringEvents ?? []) byId.set(e.id, e);
  const events = [...byId.values()].sort(
    (a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime(),
  );

  return <GrowthCalendarClient events={events} autoOpenCreate={autoOpenCreate} />;
}

import { startOfMonth, endOfMonth, startOfDay, endOfDay, subMonths, addMonths } from "date-fns";

import { requireUser } from "@/lib/auth";
import { CalendarClient } from "./calendar-client";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const { supabase } = await requireUser();
  const now = new Date();
  const rangeStart = startOfDay(subMonths(startOfMonth(now), 1));
  const rangeEnd = endOfDay(addMonths(endOfMonth(now), 2));

  const [{ data: events }, { data: classes }] = await Promise.all([
    supabase
      .from("calendar_events")
      .select("*")
      .gte("start_at", rangeStart.toISOString())
      .lte("start_at", rangeEnd.toISOString())
      .order("start_at"),
    supabase.from("classes").select("id, name, color").order("name"),
  ]);

  return (
    <CalendarClient
      events={events ?? []}
      classes={classes ?? []}
    />
  );
}

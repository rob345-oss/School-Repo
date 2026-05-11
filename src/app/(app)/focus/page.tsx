import { requireUser } from "@/lib/auth";
import { FocusClient } from "./focus-client";

export const dynamic = "force-dynamic";

export default async function FocusPage() {
  const { supabase } = await requireUser();
  const { data: tasks } = await supabase
    .from("tasks")
    .select("id, title")
    .neq("status", "done")
    .limit(50);
  const { data: sessions } = await supabase
    .from("focus_sessions")
    .select("id, label, started_at, duration_min")
    .order("started_at", { ascending: false })
    .limit(20);
  return <FocusClient tasks={tasks ?? []} sessions={sessions ?? []} />;
}

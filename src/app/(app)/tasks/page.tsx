import { requireUser } from "@/lib/auth";
import { TasksClient } from "./tasks-client";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const { supabase } = await requireUser();
  const [{ data: tasks }, { data: classes }] = await Promise.all([
    supabase
      .from("tasks")
      .select("*")
      .order("position", { ascending: true })
      .order("due_date", { ascending: true, nullsFirst: false }),
    supabase.from("classes").select("id, name, color").order("name"),
  ]);

  return (
    <TasksClient
      initialTasks={tasks ?? []}
      classes={classes ?? []}
    />
  );
}

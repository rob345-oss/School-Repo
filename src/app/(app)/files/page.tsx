import { requireUser } from "@/lib/auth";
import { FilesClient } from "./files-client";

export const dynamic = "force-dynamic";

export default async function FilesPage() {
  const { supabase } = await requireUser();
  const [{ data: files }, { data: classes }] = await Promise.all([
    supabase.from("files").select("*").order("created_at", { ascending: false }),
    supabase.from("classes").select("id, name, color").order("name"),
  ]);
  return <FilesClient initialFiles={files ?? []} classes={classes ?? []} />;
}

import { requireUser } from "@/lib/auth";
import { NewNoteForm } from "./new-note-form";

export const dynamic = "force-dynamic";

export default async function NewNotePage() {
  const { supabase } = await requireUser();
  const [{ data: classes }, { data: templates }] = await Promise.all([
    supabase.from("classes").select("id, name, color").order("name"),
    supabase.from("templates").select("id, name, kind, content").order("name"),
  ]);
  return <NewNoteForm classes={classes ?? []} templates={templates ?? []} />;
}

import { notFound } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { NoteEditor } from "./note-editor";

export const dynamic = "force-dynamic";

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireUser();

  const [{ data: note }, { data: classes }] = await Promise.all([
    supabase.from("notes").select("*").eq("id", id).maybeSingle(),
    supabase.from("classes").select("id, name, color").order("name"),
  ]);
  if (!note) notFound();

  return <NoteEditor note={note} classes={classes ?? []} />;
}

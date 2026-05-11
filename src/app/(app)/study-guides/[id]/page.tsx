import { notFound } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { StudyGuideEditor } from "./editor";

export const dynamic = "force-dynamic";

export default async function StudyGuideDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const [{ data: guide }, { data: notes }] = await Promise.all([
    supabase.from("study_guides").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("notes")
      .select("id, title, plain_text, class_id")
      .order("updated_at", { ascending: false })
      .limit(50),
  ]);
  if (!guide) notFound();
  return <StudyGuideEditor guide={guide} notes={notes ?? []} aiEnabled={!!process.env.OPENAI_API_KEY} />;
}

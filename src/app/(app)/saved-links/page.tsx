import { requireUser } from "@/lib/auth";
import { SavedLinksClient } from "./saved-links-client";

export const dynamic = "force-dynamic";

export default async function SavedLinksPage() {
  const { supabase } = await requireUser();
  const [{ data: links }, { data: classes }] = await Promise.all([
    supabase
      .from("saved_links")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("classes").select("id, name, color").order("name"),
  ]);
  return <SavedLinksClient links={links ?? []} classes={classes ?? []} />;
}

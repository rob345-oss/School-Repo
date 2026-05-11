import { requireUser } from "@/lib/auth";
import { WordSearchClient } from "./word-search-client";

export const dynamic = "force-dynamic";

export default async function WordSearchPage() {
  const { supabase } = await requireUser();
  const { data: saved } = await supabase
    .from("word_searches")
    .select("id, title, words, created_at")
    .order("created_at", { ascending: false });
  return <WordSearchClient saved={saved ?? []} />;
}

import { requireUser } from "@/lib/auth";
import { BooksClient } from "./books-client";

export const dynamic = "force-dynamic";

export default async function BooksPage() {
  const { supabase } = await requireUser();
  const [{ data: books }, { data: classes }] = await Promise.all([
    supabase.from("books").select("*").order("created_at", { ascending: false }),
    supabase.from("classes").select("id, name, color").order("name"),
  ]);
  return <BooksClient initialBooks={books ?? []} classes={classes ?? []} />;
}

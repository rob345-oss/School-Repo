import { requireUser } from "@/lib/auth";
import { BrainDumpClient } from "./brain-dump-client";

export const dynamic = "force-dynamic";

export default async function BrainDumpPage() {
  const { supabase } = await requireUser();
  const { data: items } = await supabase
    .from("brain_dump_items")
    .select("*")
    .order("created_at", { ascending: false });
  return <BrainDumpClient items={items ?? []} />;
}

import { FilesClient } from "./files-client";
import { requireUser } from "@/lib/auth";

export default async function IronmanFilesPage() {
  const { supabase, user } = await requireUser();

  const { data: files } = await supabase
    .from("uploaded_files")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Training records</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Registrations, bike fit notes, receipts — stored in your private Supabase bucket.
        </p>
      </div>
      <FilesClient initial={(files ?? []) as Record<string, unknown>[]} />
    </div>
  );
}

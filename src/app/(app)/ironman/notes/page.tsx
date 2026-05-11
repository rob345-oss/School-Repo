import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

const FIELDS = [
  { key: "title", label: "Title", type: "text" as const },
  { key: "body", label: "Body", type: "textarea" as const },
  { key: "tags", label: "Tags (comma-separated)", type: "textarea" as const },
];

export default async function IronmanNotesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; new?: string }>;
}) {
  const { supabase, user } = await requireUser();

  const { q, new: newQ } = await searchParams;
  const openCreate = newQ === "1";
  let query = supabase.from("notes").select("*").eq("user_id", user.id);

  const term = q?.trim();
  if (term) {
    const safe = term.replace(/%/g, "").replace(/,/g, "");
    if (safe.length > 0) {
      query = query.or(`title.ilike.%${safe}%,body.ilike.%${safe}%`);
    }
  }

  const { data: rows } = await query.order("updated_at", { ascending: false });

  return (
    <div className="space-y-4">
      <form
        className="flex flex-wrap items-end gap-2"
        action={`${IM}/notes`}
        method="get"
      >
        <div className="space-y-1">
          <label htmlFor="q" className="text-sm font-medium">
            Search
          </label>
          <input
            id="q"
            name="q"
            defaultValue={term ?? ""}
            placeholder="Title or body…"
            className="border-input bg-background flex h-10 w-64 rounded-md border px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="bg-primary text-primary-foreground h-10 rounded-md px-4 text-sm font-medium"
        >
          Search
        </button>
      </form>
      <SimpleCrudPage
        title="Notes & coach questions"
        description="Reflections, strategy, injuries, mental notes — searchable and tagged."
        table="notes"
        rows={(rows ?? []) as Record<string, unknown>[]}
        fields={FIELDS}
        revalidatePaths={[`${IM}/notes`]}
        createInSheet
        initialSheetOpen={openCreate}
      />
    </div>
  );
}

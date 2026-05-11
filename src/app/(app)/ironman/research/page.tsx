import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

const FIELDS = [
  { key: "title", label: "Title", type: "text" as const },
  { key: "link", label: "Link", type: "url" as const },
  { key: "category", label: "Category", type: "text" as const },
  { key: "summary", label: "Summary", type: "textarea" as const },
  { key: "key_takeaways", label: "Key takeaways", type: "textarea" as const },
  { key: "action_item", label: "Action item", type: "textarea" as const },
];

export default async function IronmanResearchPage() {
  const { supabase, user } = await requireUser();

  const { data: rows } = await supabase
    .from("research_logs")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  return (
    <SimpleCrudPage
      title="Research log"
      description="Articles, videos, gear reviews, and ideas — your personal library."
      table="research_logs"
      rows={(rows ?? []) as Record<string, unknown>[]}
      fields={FIELDS}
      revalidatePaths={[`${IM}/research`]}
    />
  );
}

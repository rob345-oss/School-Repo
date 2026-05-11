import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

const FIELDS = [
  { key: "name", label: "Name", type: "text" as const },
  { key: "category", label: "Category", type: "text" as const },
  { key: "purchase_date", label: "Purchase date", type: "date" as const },
  { key: "cost_cents", label: "Cost (cents)", type: "number" as const },
  { key: "maintenance_notes", label: "Maintenance notes", type: "textarea" as const },
  { key: "replacement_reminder_date", label: "Replace by", type: "date" as const },
  { key: "mileage_km", label: "Mileage (km)", type: "number" as const },
  { key: "hours_used", label: "Hours used", type: "number" as const },
];

export default async function IronmanGearPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const { supabase, user } = await requireUser();

  const { new: newQ } = await searchParams;
  const openCreate = newQ === "1";

  const { data: rows } = await supabase
    .from("gear")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  return (
    <SimpleCrudPage
      title="Gear & equipment"
      description="Track bikes, shoes, wetsuit, tools, and mileage for wear items."
      table="gear"
      rows={(rows ?? []) as Record<string, unknown>[]}
      fields={FIELDS}
      revalidatePaths={[`${IM}/gear`]}
      createInSheet
      initialSheetOpen={openCreate}
    />
  );
}

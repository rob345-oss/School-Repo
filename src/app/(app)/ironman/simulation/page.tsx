import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

const FIELDS = [
  {
    key: "simulation_type",
    label: "Type",
    type: "select" as const,
    options: [
      { value: "swim_bike_brick", label: "Swim–bike brick" },
      { value: "bike_run_brick", label: "Bike–run brick" },
      { value: "full_brick", label: "Long brick" },
      { value: "gear_test", label: "Gear test" },
      { value: "fueling_rehearsal", label: "Fueling rehearsal" },
      { value: "other", label: "Other" },
    ],
  },
  { key: "planned_date", label: "Planned date", type: "date" as const },
  { key: "fueling_plan", label: "Fueling plan", type: "textarea" as const },
  { key: "gear_test_notes", label: "Gear test notes", type: "textarea" as const },
  { key: "post_notes", label: "After — notes", type: "textarea" as const },
  { key: "completed", label: "Completed", type: "checkbox" as const },
];

export default async function IronmanSimulationPage() {
  const { supabase, user } = await requireUser();

  const { data: rows } = await supabase
    .from("race_simulations")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  return (
    <SimpleCrudPage
      title="Race simulation planner"
      description="Rehearse bricks, fueling, and kit — keep efforts appropriate to your plan and health."
      table="race_simulations"
      rows={(rows ?? []) as Record<string, unknown>[]}
      fields={FIELDS}
      revalidatePaths={[`${IM}/simulation`]}
    />
  );
}

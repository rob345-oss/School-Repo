import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

const FIELDS = [
  { key: "name", label: "Name", type: "text" as const },
  {
    key: "sport",
    label: "Sport",
    type: "select" as const,
    options: [
      { value: "bike", label: "Bike" },
      { value: "run", label: "Run" },
      { value: "swim", label: "Swim" },
    ],
  },
  { key: "distance_km", label: "Distance (km)", type: "number" as const },
  { key: "elevation_m", label: "Elevation (m)", type: "number" as const },
  { key: "safety_notes", label: "Safety notes", type: "textarea" as const },
  { key: "traffic_level", label: "Traffic", type: "text" as const },
  { key: "water_stops", label: "Water stops", type: "textarea" as const },
  { key: "map_url", label: "Map URL", type: "url" as const },
];

export default async function IronmanRoutesPage() {
  const { supabase, user } = await requireUser();

  const { data: rows } = await supabase
    .from("routes")
    .select("*")
    .eq("user_id", user.id)
    .order("name");

  return (
    <SimpleCrudPage
      title="Route library"
      description="Bike, run, and swim locations with safety context."
      table="routes"
      rows={(rows ?? []) as Record<string, unknown>[]}
      fields={FIELDS}
      revalidatePaths={[`${IM}/routes`]}
    />
  );
}

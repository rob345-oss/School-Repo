import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

const FIELDS = [
  {
    key: "record_key",
    label: "Record",
    type: "select" as const,
    options: [
      { value: "mile", label: "Fastest mile" },
      { value: "5k", label: "Fastest 5K" },
      { value: "longest_run_km", label: "Longest run (km)" },
      { value: "longest_ride_km", label: "Longest ride (km)" },
      { value: "longest_swim_km", label: "Longest swim (km)" },
      { value: "ftp_watts", label: "Best FTP estimate (W)" },
      { value: "best_race", label: "Best race result" },
    ],
  },
  { key: "value", label: "Value (numeric)", type: "number" as const },
  { key: "unit", label: "Unit", type: "text" as const },
  { key: "achieved_on", label: "Date", type: "date" as const },
  { key: "notes", label: "Notes", type: "textarea" as const },
];

export default async function IronmanPrsPage() {
  const { supabase, user } = await requireUser();

  const { data: rows } = await supabase
    .from("personal_bests")
    .select("*")
    .eq("user_id", user.id)
    .order("record_key");

  return (
    <SimpleCrudPage
      title="Personal bests"
      description="Track meaningful markers — numbers are for motivation, not self-worth."
      table="personal_bests"
      rows={(rows ?? []) as Record<string, unknown>[]}
      fields={FIELDS}
      revalidatePaths={[`${IM}/prs`]}
    />
  );
}

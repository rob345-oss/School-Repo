import { InjuryAlertCard } from "@/components/training/safety/injury-alert-card";
import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

const FIELDS = [
  { key: "pain_location", label: "Pain location", type: "text" as const },
  { key: "severity", label: "Severity (1–10)", type: "number" as const },
  { key: "when_it_appears", label: "When it appears", type: "textarea" as const },
  { key: "gets_worse", label: "Gets worse with activity", type: "checkbox" as const },
  { key: "notes", label: "Notes", type: "textarea" as const },
];

export default async function IronmanInjuryPage() {
  const { supabase, user } = await requireUser();

  const { data: rows } = await supabase
    .from("injury_logs")
    .select("*")
    .eq("user_id", user.id)
    .order("logged_at", { ascending: false })
    .limit(40);

  const injuries = rows ?? [];
  const severe = injuries.some((i) => Number(i.severity) >= 8);
  const locs = injuries.map((i) => String(i.pain_location).toLowerCase());
  const recurring =
    locs.length >= 3 &&
    Object.values(
      locs.slice(0, 12).reduce<Record<string, number>>((acc, l) => {
        acc[l] = (acc[l] ?? 0) + 1;
        return acc;
      }, {}),
    ).some((c) => c >= 3);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Injury & red flags</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Log symptoms for your own records. Escalate to a coach, parent, or clinician when pain is strong or persistent.
        </p>
      </div>
      <InjuryAlertCard severe={severe} recurring={recurring} />
      <SimpleCrudPage
        title="Pain log"
        table="injury_logs"
        rows={injuries as Record<string, unknown>[]}
        fields={FIELDS}
        revalidatePaths={[`${IM}/injury`, IM]}
      />
    </div>
  );
}

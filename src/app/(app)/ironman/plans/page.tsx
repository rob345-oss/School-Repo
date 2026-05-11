import Link from "next/link";

import { PlanDisclaimer } from "@/components/training/safety/plan-disclaimer";
import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

const FIELDS = [
  { key: "name", label: "Plan name", type: "text" as const },
  { key: "start_date", label: "Plan start (Monday anchor)", type: "date" as const },
  { key: "race_id", label: "Race ID (optional, from Race page)", type: "text" as const },
  { key: "disclaimer_ack", label: "I understand plans are templates only", type: "checkbox" as const },
];

export default async function IronmanPlansPage() {
  const { supabase, user } = await requireUser();

  const { data: rows } = await supabase
    .from("training_plans")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Training plan builder</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Build phase-based weeks, then open a plan to add sessions and push a week to your calendar.
        </p>
      </div>
      <PlanDisclaimer />
      <SimpleCrudPage
        title="Plans"
        table="training_plans"
        rows={(rows ?? []) as Record<string, unknown>[]}
        fields={FIELDS}
        revalidatePaths={[`${IM}/plans`]}
      />
      <div className="space-y-2 rounded-lg border p-4 text-sm">
        <p className="font-medium">Open a plan</p>
        <ul className="text-muted-foreground list-disc space-y-1 pl-5">
          {(rows ?? []).map((p) => (
            <li key={String(p.id)}>
              <Link href={`${IM}/plans/${p.id}`} className="text-primary underline">
                {String(p.name ?? "Untitled")}
              </Link>
            </li>
          ))}
        </ul>
        {(rows ?? []).length === 0 ? <p>No plans yet — create one above.</p> : null}
      </div>
    </div>
  );
}

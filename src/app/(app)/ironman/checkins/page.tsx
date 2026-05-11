import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

import { CheckinChart } from "./checkin-chart";

const STATUS_OPTS = [
  { value: "feeling_great", label: "Feeling great" },
  { value: "tired", label: "Tired" },
  { value: "sore", label: "Sore" },
  { value: "stressed", label: "Stressed" },
  { value: "sick", label: "Sick" },
  { value: "minor_pain", label: "Minor pain" },
  { value: "need_rest", label: "Need rest" },
  { value: "motivated", label: "Motivated" },
  { value: "low_motivation", label: "Low motivation" },
];

const SCORE: Record<string, number> = {
  feeling_great: 5,
  motivated: 4,
  tired: 2,
  sore: 2,
  stressed: 2,
  minor_pain: 1,
  sick: 0,
  need_rest: 1,
  low_motivation: 1,
};

const FIELDS = [
  { key: "checkin_date", label: "Date", type: "date" as const },
  {
    key: "status",
    label: "Status",
    type: "select" as const,
    options: STATUS_OPTS,
  },
  { key: "notes", label: "Notes", type: "textarea" as const },
];

export default async function IronmanCheckinsPage() {
  const { supabase, user } = await requireUser();

  const { data: rows } = await supabase
    .from("daily_checkins")
    .select("*")
    .eq("user_id", user.id)
    .order("checkin_date", { ascending: false })
    .limit(60);

  const chartData = [...(rows ?? [])]
    .reverse()
    .map((r) => ({
      date: r.checkin_date,
      score: SCORE[r.status as string] ?? 2,
      status: r.status,
    }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">State of the athlete</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Quick daily check-ins — trends are approximate, not diagnostics.
        </p>
      </div>

      <CheckinChart data={chartData} />

      <SimpleCrudPage
        title="Check-ins"
        table="daily_checkins"
        rows={(rows ?? []) as Record<string, unknown>[]}
        fields={FIELDS}
        revalidatePaths={[`${IM}/checkins`]}
      />
    </div>
  );
}

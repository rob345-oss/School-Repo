import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IM } from "@/lib/ironman-paths";
import { requireUser } from "@/lib/auth";

const CATEGORIES = [
  "gear",
  "race_fees",
  "travel",
  "nutrition",
  "bike_maintenance",
  "coaching",
  "gym_pool",
  "other",
];

const FIELDS = [
  {
    key: "category",
    label: "Category",
    type: "select" as const,
    options: CATEGORIES.map((c) => ({ value: c, label: c })),
  },
  { key: "amount_cents", label: "Amount (USD cents)", type: "number" as const },
  { key: "spent_on", label: "Date", type: "date" as const },
  { key: "notes", label: "Notes", type: "textarea" as const },
];

export default async function IronmanBudgetPage() {
  const { supabase, user } = await requireUser();

  const { data: rows } = await supabase
    .from("budget_items")
    .select("*")
    .eq("user_id", user.id)
    .order("spent_on", { ascending: false });

  const list = (rows ?? []) as { amount_cents: number; spent_on: string; category: string }[];
  const totalCents = list.reduce((a, r) => a + (r.amount_cents || 0), 0);
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${now.getMonth()}`;
  const monthCents = list
    .filter((r) => {
      const d = new Date(r.spent_on + "T12:00:00");
      return `${d.getFullYear()}-${d.getMonth()}` === monthKey;
    })
    .reduce((a, r) => a + (r.amount_cents || 0), 0);

  const byCat: Record<string, number> = {};
  for (const r of list) {
    byCat[r.category] = (byCat[r.category] ?? 0) + r.amount_cents;
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total spend</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            ${(totalCents / 100).toFixed(2)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">This month</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            ${(monthCents / 100).toFixed(2)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">By category</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-xs">
            {Object.entries(byCat).length === 0 ? (
              <span className="text-muted-foreground">No items</span>
            ) : (
              Object.entries(byCat).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2">
                  <span>{k}</span>
                  <span>${(v / 100).toFixed(2)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
      <SimpleCrudPage
        title="Budget tracker"
        description="Rough spend visibility — not tax or accounting advice."
        table="budget_items"
        rows={(rows ?? []) as Record<string, unknown>[]}
        fields={FIELDS}
        revalidatePaths={[`${IM}/budget`]}
      />
    </div>
  );
}

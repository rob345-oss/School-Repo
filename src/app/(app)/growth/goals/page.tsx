import { GrowthPageHeader } from "@/components/growth/growth-page-header";
import { GrowthPanel, GrowthPanelTitle } from "@/components/growth/growth-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { createGoal, deleteGoal, setGoalStatus } from "./actions";

export const dynamic = "force-dynamic";

const statuses = ["active", "paused", "done"] as const;

const field =
  "rounded-xl border-[var(--growth-surface-border)] bg-white/50 text-[var(--growth-ink)] dark:bg-black/20";

export default async function GrowthGoalsPage() {
  const { supabase, user } = await requireUser();
  const { data: goals } = await supabase
    .from("goals")
    .select("id, title, target_date, status, notes")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-10">
      <GrowthPageHeader
        eyebrow="Direction"
        title="Goals"
        description="Motion-style clarity — a short list of outcomes that deserve calendar-level protection."
      />

      <GrowthPanel padding="md">
        <GrowthPanelTitle className="mb-4">New goal</GrowthPanelTitle>
        <form action={createGoal} className="space-y-4">
          <Input
            name="title"
            placeholder="Outcome you want to be true"
            required
            className={cn("h-11", field)}
          />
          <Input name="target_date" type="date" className={cn("h-11 max-w-xs", field)} />
          <Textarea
            name="notes"
            rows={2}
            placeholder="Why it matters"
            className={field}
          />
          <Button
            type="submit"
            className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-8 text-white shadow-lg shadow-teal-500/20"
          >
            Add goal
          </Button>
        </form>
      </GrowthPanel>

      <div className="space-y-3">
        {!goals?.length ? (
          <p className="text-sm text-[var(--growth-ink-muted)]">
            Start with one goal you can measure by Friday.
          </p>
        ) : (
          goals.map((g) => (
            <GrowthPanel key={g.id} padding="md">
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <h3 className="text-lg font-semibold tracking-tight text-[var(--growth-ink)]">
                  {g.title}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {statuses.map((st) => (
                    <form key={st} action={setGoalStatus.bind(null, g.id, st)}>
                      <Button
                        type="submit"
                        size="sm"
                        variant={g.status === st ? "default" : "outline"}
                        className={cn(
                          "h-7 rounded-full px-2.5 text-[11px] capitalize",
                          g.status === st &&
                            "border-0 bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm",
                        )}
                      >
                        {st}
                      </Button>
                    </form>
                  ))}
                  <form action={deleteGoal.bind(null, g.id)}>
                    <Button type="submit" variant="ghost" size="sm">
                      Delete
                    </Button>
                  </form>
                </div>
              </div>
              <div className="space-y-2 text-sm text-[var(--growth-ink-muted)]">
                <Badge
                  variant="secondary"
                  className="rounded-full border-[var(--growth-surface-border)] bg-[var(--growth-surface)] capitalize"
                >
                  {g.status}
                </Badge>
                {g.target_date ? (
                  <p>
                    <span className="font-medium text-[var(--growth-ink)]">Target — </span>
                    {g.target_date}
                  </p>
                ) : null}
                {g.notes ? <p>{g.notes}</p> : null}
              </div>
            </GrowthPanel>
          ))
        )}
      </div>
    </div>
  );
}

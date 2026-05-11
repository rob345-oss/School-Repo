import { format, startOfWeek } from "date-fns";

import { GrowthPageHeader } from "@/components/growth/growth-page-header";
import { GrowthPanel, GrowthPanelTitle } from "@/components/growth/growth-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { deleteWeeklyReviewAction, saveWeeklyReview } from "./actions";

export const dynamic = "force-dynamic";

const field =
  "rounded-xl border-[var(--growth-surface-border)] bg-white/50 text-[var(--growth-ink)] dark:bg-black/20";

export default async function GrowthReviewPage() {
  const { supabase, user } = await requireUser();
  const weekStart = format(
    startOfWeek(new Date(), { weekStartsOn: 1 }),
    "yyyy-MM-dd",
  );

  const { data: reviews } = await supabase
    .from("weekly_reviews")
    .select("id, week_start, wins, struggles, focus_next, created_at")
    .eq("user_id", user.id)
    .order("week_start", { ascending: false })
    .limit(12);

  const current = reviews?.find((r) => r.week_start === weekStart);

  return (
    <div className="space-y-10">
      <GrowthPageHeader
        eyebrow="Reflect"
        title="Weekly review"
        description="Sunsama-style closure: name what worked, what resisted you, and the one thread to pull next week."
      />

      <GrowthPanel padding="lg">
        <GrowthPanelTitle className="mb-6">This week</GrowthPanelTitle>
        <form action={saveWeeklyReview} className="space-y-5">
          <input type="hidden" name="week_start" value={weekStart} />
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--growth-ink-muted)]">
              Week of
            </label>
            <Input
              value={weekStart}
              readOnly
              className={cn("max-w-xs bg-[var(--growth-surface)]", field)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--growth-ink)]">
              Wins
            </label>
            <Textarea
              name="wins"
              rows={4}
              defaultValue={current?.wins ?? ""}
              placeholder="What moved forward? What are you proud of?"
              className={cn("min-h-[100px] resize-y", field)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--growth-ink)]">
              Friction
            </label>
            <Textarea
              name="struggles"
              rows={4}
              defaultValue={current?.struggles ?? ""}
              placeholder="Where did you stall, avoid, or overthink?"
              className={cn("min-h-[100px] resize-y", field)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-[var(--growth-ink)]">
              Next week&apos;s thread
            </label>
            <Textarea
              name="focus_next"
              rows={4}
              defaultValue={current?.focus_next ?? ""}
              placeholder="If you only protected one priority, what would it be?"
              className={cn("min-h-[100px] resize-y", field)}
            />
          </div>
          <Button
            type="submit"
            className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-8 text-white shadow-lg shadow-teal-500/20"
          >
            Save review
          </Button>
        </form>
      </GrowthPanel>

      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--growth-ink-muted)]">
          Archive
        </p>
        <div className="space-y-3">
          {!reviews?.filter((r) => r.week_start !== weekStart).length ? (
            <p className="text-sm text-[var(--growth-ink-muted)]">
              Past reviews will appear here.
            </p>
          ) : (
            reviews
              ?.filter((r) => r.week_start !== weekStart)
              .map((r) => (
                <GrowthPanel key={r.id} padding="md">
                  <div className="mb-3 flex flex-row items-start justify-between gap-3">
                    <p className="text-sm font-medium text-[var(--growth-ink)]">
                      Week of {r.week_start}
                    </p>
                    <form action={deleteWeeklyReviewAction.bind(null, r.id)}>
                      <Button type="submit" variant="ghost" size="sm">
                        Remove
                      </Button>
                    </form>
                  </div>
                  <div className="space-y-2 text-sm text-[var(--growth-ink-muted)]">
                    {r.wins ? (
                      <p>
                        <span className="font-medium text-[var(--growth-ink)]">
                          Wins —{" "}
                        </span>
                        {r.wins}
                      </p>
                    ) : null}
                    {r.focus_next ? (
                      <p>
                        <span className="font-medium text-[var(--growth-ink)]">
                          Next —{" "}
                        </span>
                        {r.focus_next}
                      </p>
                    ) : null}
                  </div>
                </GrowthPanel>
              ))
          )}
        </div>
      </div>
    </div>
  );
}

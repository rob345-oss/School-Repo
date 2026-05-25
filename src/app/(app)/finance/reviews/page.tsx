import { Sparkles } from "lucide-react";

import { EmptyState } from "@/components/finance/empty-state";
import { SectionHeader } from "@/components/finance/section-header";
import { requireUser } from "@/lib/auth";
import { listFinanceReviews } from "@/lib/finance/queries";

const DEFAULT_CHECKLIST = [
  "Review uncategorized transactions",
  "Check subscriptions",
  "Compare spending to budget",
  "Review upcoming bills",
  "Check savings progress",
  "Review debt payments",
  "Look for unusual spending",
  "Update financial goals",
];

export default async function FinanceReviewsPage() {
  const { supabase, user } = await requireUser();
  const reviews = await listFinanceReviews(supabase, user.id);

  return (
    <div>
      <SectionHeader
        title="Financial reviews"
        description="Weekly or monthly closing rituals — checklist items persist per review period."
      />
      <div className="mb-8 finance-panel-surface rounded-2xl p-4 sm:p-5">
        <h2 className="text-sm font-semibold tracking-tight">Default checklist</h2>
        <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-muted-foreground">
          {DEFAULT_CHECKLIST.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      {reviews.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No reviews logged"
          description="Create a weekly or monthly review, tick checklist items, and capture observations plus action items."
        />
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id} className="finance-panel-surface rounded-2xl p-4 text-sm">
              <div className="flex justify-between gap-2 font-medium">
                <span className="capitalize">{r.period}</span>
                <span className="text-muted-foreground">
                  {r.period_start} → {r.period_end}
                </span>
              </div>
              {r.is_completed ? (
                <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">Completed</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

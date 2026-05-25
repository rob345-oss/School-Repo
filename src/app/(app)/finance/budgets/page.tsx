import { Target } from "lucide-react";

import { EmptyState } from "@/components/finance/empty-state";
import { MoneyAmount } from "@/components/finance/money-amount";
import { SectionHeader } from "@/components/finance/section-header";
import { requireUser } from "@/lib/auth";
import { resolveCategoryLabel } from "@/lib/finance/category-label";
import { calendarMonthRange } from "@/lib/finance/month-range";
import { listFinanceBudgets, listFinanceCategories } from "@/lib/finance/queries";
import { spendingByCategory } from "@/lib/finance/reports";

export default async function FinanceBudgetsPage() {
  const { supabase, user } = await requireUser();
  const range = calendarMonthRange();
  const [budgets, spend, categories] = await Promise.all([
    listFinanceBudgets(supabase, user.id),
    spendingByCategory(supabase, user.id, range),
    listFinanceCategories(supabase, user.id),
  ]);

  return (
    <div>
      <SectionHeader
        title="Budgets"
        description="Monthly envelopes with rollover — assign category targets on finance_budget_categories once you define a period."
      />
      {budgets.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No budget periods"
          description="Create a monthly budget record, then assign category targets. Actuals compare to transactions in that window."
        />
      ) : (
        <ul className="space-y-3">
          {budgets.map((b) => (
            <li key={b.id} className="finance-panel-surface rounded-2xl p-4">
              <div className="flex flex-wrap justify-between gap-2 text-sm font-medium">
                <span>
                  {b.period_start} → {b.period_end}
                </span>
                {b.rollover_enabled ? (
                  <span className="text-xs text-muted-foreground">Rollover on</span>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-8 finance-panel-surface rounded-2xl p-4 sm:p-5">
        <h2 className="text-sm font-semibold tracking-tight">
          Actual spending by category (this month)
        </h2>
        {spend.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No expense transactions in this period.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {spend.map((c) => (
              <li
                key={c.categoryId ?? "uncat"}
                className="flex justify-between gap-2 text-sm"
              >
                <span className="truncate font-medium">
                  {resolveCategoryLabel(c.categoryId, categories)}
                </span>
                <MoneyAmount value={c.amount} className="shrink-0" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

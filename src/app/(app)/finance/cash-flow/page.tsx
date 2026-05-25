import { ChartEmpty } from "@/components/finance/chart-empty";
import { SectionHeader } from "@/components/finance/section-header";
import { StatCard } from "@/components/finance/stat-card";
import { MoneyAmount } from "@/components/finance/money-amount";
import { ChartCard } from "@/components/finance/chart-card";
import { requireUser } from "@/lib/auth";
import { resolveCategoryLabel } from "@/lib/finance/category-label";
import { calendarMonthRange } from "@/lib/finance/month-range";
import { listFinanceCategories } from "@/lib/finance/queries";
import {
  monthlyExpenses,
  monthlyIncome,
  netCashFlow,
  spendingByCategory,
} from "@/lib/finance/reports";

export default async function FinanceCashFlowPage() {
  const { supabase, user } = await requireUser();
  const range = calendarMonthRange();
  const [inc, exp, flow, cat, categories] = await Promise.all([
    monthlyIncome(supabase, user.id, range),
    monthlyExpenses(supabase, user.id, range),
    netCashFlow(supabase, user.id, range),
    spendingByCategory(supabase, user.id, range),
    listFinanceCategories(supabase, user.id),
  ]);

  return (
    <div>
      <SectionHeader
        title="Cash flow"
        description="Income and expenses from transactions in the selected calendar month. Charts need monthly rollups you wire later."
      />
      <div className="grid gap-3 md:grid-cols-3">
        <StatCard title="Income (this month)">
          <MoneyAmount value={inc} />
        </StatCard>
        <StatCard title="Expenses (this month)">
          <MoneyAmount value={exp} />
        </StatCard>
        <StatCard title="Net cash flow">
          <MoneyAmount value={flow} signed />
        </StatCard>
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <ChartCard title="Income by month" subtitle="Populate from SQL or aggregates">
          <ChartEmpty message="No multi-month income series in this view yet." />
        </ChartCard>
        <ChartCard title="Expenses by month" subtitle="Populate from SQL or aggregates">
          <ChartEmpty message="No multi-month expense series in this view yet." />
        </ChartCard>
      </div>
      <div className="mt-6 finance-panel-surface rounded-2xl p-4 sm:p-5">
        <h2 className="text-sm font-semibold tracking-tight">Category mix (current month)</h2>
        {cat.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            No categorized expenses in this period.
          </p>
        ) : (
          <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            {cat.map((c) => (
              <li
                key={c.categoryId ?? "uncat"}
                className="flex justify-between rounded-lg bg-muted/40 px-3 py-2"
              >
                <span className="truncate">
                  {resolveCategoryLabel(c.categoryId, categories)}
                </span>
                <MoneyAmount value={c.amount} className="shrink-0 text-sm" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

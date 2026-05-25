import Link from "next/link";

import { ChartEmpty } from "@/components/finance/chart-empty";
import { SectionHeader } from "@/components/finance/section-header";
import { StatCard } from "@/components/finance/stat-card";
import { MoneyAmount } from "@/components/finance/money-amount";
import { ChartCard } from "@/components/finance/chart-card";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { resolveCategoryLabel } from "@/lib/finance/category-label";
import { cn } from "@/lib/utils";
import { calendarMonthRange } from "@/lib/finance/month-range";
import {
  listFinanceCategories,
  listFinanceTransactions,
  listFinanceRecurringPayments,
} from "@/lib/finance/queries";
import {
  debtSummary,
  monthlyExpenses,
  monthlyIncome,
  netWorth,
  receivableSummary,
  savingsProgress,
  spendingByCategory,
  subscriptionTotal,
  upcomingBills,
} from "@/lib/finance/reports";

export default async function FinanceDashboardPage() {
  const { supabase, user } = await requireUser();
  const range = calendarMonthRange();
  const [
    nw,
    inc,
    exp,
    subs,
    debt,
    recv,
    spendCat,
    bills,
    goals,
    txs,
    categories,
  ] = await Promise.all([
    netWorth(supabase, user.id),
    monthlyIncome(supabase, user.id, range),
    monthlyExpenses(supabase, user.id, range),
    subscriptionTotal(supabase, user.id),
    debtSummary(supabase, user.id),
    receivableSummary(supabase, user.id),
    spendingByCategory(supabase, user.id, range),
    upcomingBills(supabase, user.id),
    savingsProgress(supabase, user.id),
    listFinanceTransactions(supabase, user.id, 8),
    listFinanceCategories(supabase, user.id),
  ]);
  const recurring = await listFinanceRecurringPayments(supabase, user.id);
  const billsToShow = recurring.length ? recurring : bills;

  return (
    <div>
      <SectionHeader
        title="Dashboard"
        description="Budget progress, bills, subscriptions, and trends from your data."
        actions={
          <Link
            href="/finance/reviews"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-full")}
          >
            Start review
          </Link>
        }
      />

      <div className="grid gap-3 lg:grid-cols-4">
        <StatCard title="Net worth">
          <MoneyAmount value={nw.net} />
        </StatCard>
        <StatCard title="Assets">
          <MoneyAmount value={nw.assets} />
        </StatCard>
        <StatCard title="Liabilities">
          <MoneyAmount value={nw.liabilities} />
        </StatCard>
        <StatCard title="Subscriptions / mo">
          <MoneyAmount value={subs} />
        </StatCard>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <StatCard title="Month income (range)">
          <MoneyAmount value={inc} />
        </StatCard>
        <StatCard title="Month expenses (range)">
          <MoneyAmount value={exp} />
        </StatCard>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Income trend"
          subtitle="Requires monthly aggregates — not computed in-app yet"
        >
          <ChartEmpty message="No monthly income trend loaded. Wire a rollup query or import history to chart this." />
        </ChartCard>
        <ChartCard
          title="Expense trend"
          subtitle="Requires monthly aggregates — not computed in-app yet"
        >
          <ChartEmpty message="No monthly expense trend loaded. Wire a rollup query or import history to chart this." />
        </ChartCard>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="finance-panel-surface rounded-2xl p-4 sm:p-5">
          <h2 className="text-sm font-semibold tracking-tight">Spending by category</h2>
          {spendCat.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No expense transactions in this period.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {spendCat.slice(0, 8).map((c) => (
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

        <div className="finance-panel-surface rounded-2xl p-4 sm:p-5">
          <h2 className="text-sm font-semibold tracking-tight">Savings goals</h2>
          {goals.goals.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">No savings goals yet.</p>
          ) : (
            <ul className="mt-4 space-y-3 text-sm">
              {goals.goals.map((g) => (
                <li key={g.name}>
                  <div className="flex justify-between gap-2">
                    <span className="font-medium">{g.name}</span>
                    <span className="text-muted-foreground">{g.pct}%</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className="finance-panel-surface rounded-2xl p-4 sm:p-5">
          <h2 className="text-sm font-semibold tracking-tight">Upcoming bills</h2>
          {billsToShow.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              No recurring bills scheduled.
            </p>
          ) : (
            <ul className="mt-3 space-y-2 text-sm">
              {billsToShow.slice(0, 6).map((b) => (
                <li
                  key={b.id}
                  className="flex justify-between gap-2 border-b border-border/60 py-2 last:border-0"
                >
                  <span className="truncate font-medium">{b.name}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {b.next_due_on ?? "—"} ·{" "}
                    <MoneyAmount value={Number(b.amount)} className="inline text-sm" />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="finance-panel-surface rounded-2xl p-4 sm:p-5">
          <h2 className="text-sm font-semibold tracking-tight">Debt summary</h2>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            <MoneyAmount value={debt.totalBalance} />
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Minimum payments (tracked):{" "}
            <MoneyAmount value={debt.monthlyMinimums} className="inline text-xs" />
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Owed to you (receivables):{" "}
            <MoneyAmount value={recv.totalBalance} className="inline text-xs font-medium text-foreground" />{" "}
            · {recv.count} open
          </p>
          <div className="mt-4 text-sm text-muted-foreground">
            Net worth components: assets{" "}
            <MoneyAmount value={nw.assets} className="inline text-sm" />, liabilities{" "}
            <MoneyAmount value={nw.liabilities} className="inline text-sm" />.
          </div>
        </div>
      </div>

      <div className="mt-6 finance-panel-surface rounded-2xl p-4 sm:p-5">
        <h2 className="text-sm font-semibold tracking-tight">Recent transactions</h2>
        {txs.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">No transactions yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border/70 text-sm">
            {txs.map((t) => (
              <li key={t.id} className="flex justify-between gap-2 py-2">
                <span className="truncate">{t.description}</span>
                <MoneyAmount value={Number(t.amount)} signed className="shrink-0 text-sm" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

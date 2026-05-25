import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { MoneyAmount } from "@/components/finance/money-amount";
import { SectionHeader } from "@/components/finance/section-header";
import { StatCard } from "@/components/finance/stat-card";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { listFinanceTransactions } from "@/lib/finance/queries";
import { calendarMonthRange } from "@/lib/finance/month-range";
import {
  debtSummary,
  monthlyExpenses,
  monthlyIncome,
  netCashFlow,
  netWorth,
  receivableSummary,
  subscriptionTotal,
} from "@/lib/finance/reports";

export default async function FinanceOverviewPage() {
  const { supabase, user } = await requireUser();
  const range = calendarMonthRange();
  const [nw, inc, exp, flow, subs, debt, recv, recent] = await Promise.all([
    netWorth(supabase, user.id),
    monthlyIncome(supabase, user.id, range),
    monthlyExpenses(supabase, user.id, range),
    netCashFlow(supabase, user.id, range),
    subscriptionTotal(supabase, user.id),
    debtSummary(supabase, user.id),
    receivableSummary(supabase, user.id),
    listFinanceTransactions(supabase, user.id, 6),
  ]);

  return (
    <div>
      <SectionHeader
        title="Overview"
        description="Net worth, cash flow, and what needs attention — your private finance command center."
        actions={
          <Link
            href="/finance/dashboard"
            className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "rounded-full")}
          >
            Open full dashboard
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Net worth" hint="Assets minus liabilities">
          <MoneyAmount value={nw.net} />
        </StatCard>
        <StatCard title="This month income">
          <MoneyAmount value={inc} />
        </StatCard>
        <StatCard title="This month expenses">
          <MoneyAmount value={exp} />
        </StatCard>
        <StatCard title="Est. subscriptions / mo" hint="Rolling monthly equivalent">
          <MoneyAmount value={subs} />
        </StatCard>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard title="Net cash flow (month)" hint="Income minus expenses for this calendar month">
          <MoneyAmount value={flow} signed />
        </StatCard>
        <StatCard title="Debt balance" hint={`${debt.count} active liability record(s)`}>
          <MoneyAmount value={debt.totalBalance} />
        </StatCard>
        <StatCard title="Owed to you" hint={`${recv.count} receivable record(s)`}>
          <MoneyAmount value={recv.totalBalance} />
        </StatCard>
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-semibold tracking-tight">Recent activity</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {recent.length === 0 ? (
            <li className="text-muted-foreground">
              No transactions yet.{" "}
              <Link href="/finance/transactions" className="text-primary underline-offset-4 hover:underline">
                Add your first
              </Link>
              .
            </li>
          ) : (
            recent.map((t) => (
              <li
                key={t.id}
                className="finance-panel-surface flex items-center justify-between rounded-xl px-3 py-2"
              >
                <span className="truncate font-medium">{t.description}</span>
                <MoneyAmount value={Number(t.amount)} signed className="text-sm" />
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}

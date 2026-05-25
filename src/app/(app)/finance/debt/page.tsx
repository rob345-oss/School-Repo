import { Banknote, CreditCard } from "lucide-react";

import { EmptyState } from "@/components/finance/empty-state";
import { MoneyAmount } from "@/components/finance/money-amount";
import { SectionHeader } from "@/components/finance/section-header";
import { StatCard } from "@/components/finance/stat-card";
import { requireUser } from "@/lib/auth";
import { listFinanceAccounts, listFinanceDebts } from "@/lib/finance/queries";
import { debtSummary, receivableSummary } from "@/lib/finance/reports";

import { DebtCreateForm } from "./debt-create-form";

export default async function FinanceDebtPage() {
  const { supabase, user } = await requireUser();
  const [debts, summary, recvSummary, accounts] = await Promise.all([
    listFinanceDebts(supabase, user.id),
    debtSummary(supabase, user.id),
    receivableSummary(supabase, user.id),
    listFinanceAccounts(supabase, user.id),
  ]);

  const owedByMe = debts.filter((d) => d.kind === "i_owe");
  const owedToMe = debts.filter((d) => d.kind === "owed_to_me");

  return (
    <div>
      <SectionHeader
        title="Debt payoff"
        description="Track what you owe, what others owe you, and tie rows to accounts so net worth stays accurate."
      />
      <div className="mb-8">
        <DebtCreateForm
          accounts={accounts.map((a) => ({ id: a.id, name: a.name }))}
        />
      </div>
      <h2 className="mb-3 text-sm font-semibold tracking-tight">Debts</h2>
      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        <StatCard title="Total you owe">
          <MoneyAmount value={summary.totalBalance} />
        </StatCard>
        <StatCard title="Minimum payments">
          <MoneyAmount value={summary.monthlyMinimums} />
        </StatCard>
        <StatCard title="Active debts">
          {summary.count}
        </StatCard>
      </div>
      {owedByMe.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No debts recorded"
          description="Track cards and loans with APR, minimums, and payoff strategy. Balances can mirror linked accounts."
        />
      ) : (
        <ul className="mb-10 space-y-3">
          {owedByMe.map((d) => (
            <li key={d.id} className="finance-panel-surface rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-semibold">{d.name}</p>
                  <p className="text-xs capitalize text-muted-foreground">
                    {d.payoff_strategy}
                    {d.interest_rate != null && d.interest_rate !== ""
                      ? ` · APR ${d.interest_rate}%`
                      : ""}
                  </p>
                </div>
                <MoneyAmount value={Number(d.current_balance)} />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Minimum{" "}
                <MoneyAmount
                  value={Number(d.minimum_payment ?? 0)}
                  className="inline text-xs"
                />
              </p>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mb-3 text-sm font-semibold tracking-tight">Debts owed to me</h2>
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <StatCard title="Total owed to you">
          <MoneyAmount value={recvSummary.totalBalance} />
        </StatCard>
        <StatCard title="Open receivables">
          {recvSummary.count}
        </StatCard>
      </div>
      {owedToMe.length === 0 ? (
        <EmptyState
          icon={Banknote}
          title="Nothing owed to you yet"
          description="Loans you gave friends, family IOUs, or informal splits — track them here as positive balances you expect back."
        />
      ) : (
        <ul className="space-y-3">
          {owedToMe.map((d) => (
            <li key={d.id} className="finance-panel-surface rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-semibold">{d.name}</p>
                  <p className="text-xs text-muted-foreground">Receivable</p>
                </div>
                <MoneyAmount
                  value={Number(d.current_balance)}
                  className="text-emerald-600 dark:text-emerald-400"
                />
              </div>
              {d.notes ? (
                <p className="mt-2 text-xs text-muted-foreground">{d.notes}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

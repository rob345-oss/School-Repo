import { PiggyBank } from "lucide-react";

import { BudgetProgressBar } from "@/components/finance/budget-progress-bar";
import { EmptyState } from "@/components/finance/empty-state";
import { MoneyAmount } from "@/components/finance/money-amount";
import { SectionHeader } from "@/components/finance/section-header";
import { requireUser } from "@/lib/auth";
import { listFinanceSavingsGoals } from "@/lib/finance/queries";

export default async function FinanceGoalsPage() {
  const { supabase, user } = await requireUser();
  const goals = await listFinanceSavingsGoals(supabase, user.id);

  return (
    <div>
      <SectionHeader
        title="Savings goals"
        description="Emergency fund, travel, tuition — link accounts and track progress to target dates."
      />
      {goals.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="No goals yet"
          description="Define a target amount and optional deadline. Progress updates from linked account balances or manual adjustments."
        />
      ) : (
        <ul className="space-y-4">
          {goals.map((g) => {
            const pct =
              Number(g.target_amount) > 0
                ? Math.min(
                    100,
                    Math.round(
                      (Number(g.current_amount) / Number(g.target_amount)) * 100,
                    ),
                  )
                : 0;
            return (
              <li key={g.id} className="finance-panel-surface rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-semibold">{g.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Target {g.target_date ?? "open-ended"}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    <MoneyAmount value={Number(g.current_amount)} className="block" />
                    <span className="text-muted-foreground">of </span>
                    <MoneyAmount value={Number(g.target_amount)} className="inline text-sm" />
                  </div>
                </div>
                <div className="mt-4">
                  <BudgetProgressBar spent={pct} target={100} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

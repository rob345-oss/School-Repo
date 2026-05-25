import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  FinanceAccount,
  FinanceRecurringPayment,
  FinanceTransaction,
} from "@/types/finance";

import {
  listFinanceAccounts,
  listFinanceDebts,
  listFinanceRecurringPayments,
  listFinanceSavingsGoals,
  listFinanceSubscriptions,
  listFinanceTransactions,
} from "./queries";

type SB = SupabaseClient;

function num(s: string | null | undefined): number {
  if (s == null || s === "") return 0;
  const n = Number(s);
  return Number.isFinite(n) ? n : 0;
}

export type ReportMonthRange = { start: string; end: string };

export async function monthlyIncome(
  supabase: SB,
  userId: string,
  range: ReportMonthRange,
): Promise<number> {
  const txs = await listFinanceTransactions(supabase, userId, 500);
  return txs
    .filter(
      (t) =>
        t.type === "income" &&
        t.occurred_on >= range.start &&
        t.occurred_on <= range.end,
    )
    .reduce((s, t) => s + num(t.amount), 0);
}

export async function monthlyExpenses(
  supabase: SB,
  userId: string,
  range: ReportMonthRange,
): Promise<number> {
  const txs = await listFinanceTransactions(supabase, userId, 500);
  return txs
    .filter(
      (t) =>
        (t.type === "expense" || t.type === "transfer") &&
        t.occurred_on >= range.start &&
        t.occurred_on <= range.end,
    )
    .reduce((s, t) => s + Math.abs(Math.min(0, num(t.amount))), 0);
}

export async function netCashFlow(
  supabase: SB,
  userId: string,
  range: ReportMonthRange,
): Promise<number> {
  const inc = await monthlyIncome(supabase, userId, range);
  const exp = await monthlyExpenses(supabase, userId, range);
  return inc - exp;
}

export type CategorySpend = { categoryId: string | null; amount: number };

export async function spendingByCategory(
  supabase: SB,
  userId: string,
  range: ReportMonthRange,
): Promise<CategorySpend[]> {
  const txs = await listFinanceTransactions(supabase, userId, 500);
  const map = new Map<string | null, number>();
  for (const t of txs) {
    if (t.type !== "expense") continue;
    if (t.occurred_on < range.start || t.occurred_on > range.end) continue;
    const key = t.category_id;
    map.set(key, (map.get(key) ?? 0) + Math.abs(Math.min(0, num(t.amount))));
  }
  return [...map.entries()].map(([categoryId, amount]) => ({
    categoryId,
    amount,
  }));
}

export async function upcomingBills(
  supabase: SB,
  userId: string,
): Promise<FinanceRecurringPayment[]> {
  const rows = await listFinanceRecurringPayments(supabase, userId);
  return rows.slice(0, 8);
}

export async function subscriptionTotal(
  supabase: SB,
  userId: string,
): Promise<number> {
  const subs = await listFinanceSubscriptions(supabase, userId);
  return subs.reduce((s, x) => s + num(x.monthly_equivalent), 0);
}

export type NetWorthResult = {
  assets: number;
  liabilities: number;
  net: number;
  monthDelta: number;
};

export async function netWorth(
  supabase: SB,
  userId: string,
): Promise<NetWorthResult> {
  const accounts = await listFinanceAccounts(supabase, userId);
  const debts = await listFinanceDebts(supabase, userId);
  let assets = 0;
  let liabilities = 0;
  for (const a of accounts) {
    const b = num(a.current_balance);
    const type = a.type as FinanceAccount["type"];
    if (
      type === "credit_card" ||
      type === "loan" ||
      type === "mortgage" ||
      type === "student_loan" ||
      type === "other_liability"
    ) {
      liabilities += Math.abs(b);
    } else {
      assets += b;
    }
  }
  for (const d of debts) {
    const b = num(d.current_balance);
    if (d.kind === "owed_to_me") {
      assets += b;
    } else {
      liabilities += b;
    }
  }
  return {
    assets,
    liabilities,
    net: assets - liabilities,
    monthDelta: 0,
  };
}

export type DebtSummary = {
  totalBalance: number;
  monthlyMinimums: number;
  count: number;
};

export async function debtSummary(
  supabase: SB,
  userId: string,
): Promise<DebtSummary> {
  const debts = await listFinanceDebts(supabase, userId, { kind: "i_owe" });
  return {
    totalBalance: debts.reduce((s, d) => s + num(d.current_balance), 0),
    monthlyMinimums: debts.reduce((s, d) => s + num(d.minimum_payment), 0),
    count: debts.length,
  };
}

export type ReceivableSummary = {
  totalBalance: number;
  count: number;
};

export async function receivableSummary(
  supabase: SB,
  userId: string,
): Promise<ReceivableSummary> {
  const debts = await listFinanceDebts(supabase, userId, { kind: "owed_to_me" });
  return {
    totalBalance: debts.reduce((s, d) => s + num(d.current_balance), 0),
    count: debts.length,
  };
}

export type SavingsProgress = {
  goals: { name: string; pct: number }[];
  totalTarget: number;
  totalSaved: number;
};

export async function savingsProgress(
  supabase: SB,
  userId: string,
): Promise<SavingsProgress> {
  const goals = await listFinanceSavingsGoals(supabase, userId);
  const mapped = goals.map((g) => ({
    name: g.name,
    pct:
      num(g.target_amount) > 0
        ? Math.min(
            100,
            Math.round((num(g.current_amount) / num(g.target_amount)) * 100),
          )
        : 0,
  }));
  return {
    goals: mapped,
    totalTarget: goals.reduce((s, g) => s + num(g.target_amount), 0),
    totalSaved: goals.reduce((s, g) => s + num(g.current_amount), 0),
  };
}

export async function taxRelevantExpenses(
  supabase: SB,
  userId: string,
  range: ReportMonthRange,
): Promise<FinanceTransaction[]> {
  const txs = await listFinanceTransactions(supabase, userId, 200);
  return txs.filter(
    (t) =>
      t.tax_relevant &&
      t.occurred_on >= range.start &&
      t.occurred_on <= range.end,
  );
}

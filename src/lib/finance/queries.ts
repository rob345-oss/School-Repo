import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  FinanceAccount,
  FinanceBudget,
  FinanceCategory,
  FinanceDebt,
  FinanceDebtKind,
  FinanceImportBatch,
  FinanceReceipt,
  FinanceRecurringPayment,
  FinanceReview,
  FinanceSavingsGoal,
  FinanceSubscription,
  FinanceTransaction,
} from "@/types/finance";

type SB = SupabaseClient;

function warnFinance(name: string, message: string) {
  console.warn(`[finance] ${name}:`, message);
}

export async function listFinanceAccounts(
  supabase: SB,
  userId: string,
): Promise<FinanceAccount[]> {
  const { data, error } = await supabase
    .from("finance_accounts")
    .select("*")
    .eq("user_id", userId)
    .eq("is_archived", false)
    .order("name");
  if (error) {
    warnFinance("listFinanceAccounts", error.message);
    return [];
  }
  return (data ?? []) as FinanceAccount[];
}

export async function listFinanceCategories(
  supabase: SB,
  userId: string,
): Promise<FinanceCategory[]> {
  const { data, error } = await supabase
    .from("finance_categories")
    .select("*")
    .eq("user_id", userId)
    .eq("is_archived", false)
    .order("group_key")
    .order("sort_order")
    .order("name");
  if (error) {
    warnFinance("listFinanceCategories", error.message);
    return [];
  }
  return (data ?? []) as FinanceCategory[];
}

export async function listFinanceTransactions(
  supabase: SB,
  userId: string,
  limit = 50,
): Promise<FinanceTransaction[]> {
  const { data, error } = await supabase
    .from("finance_transactions")
    .select("*")
    .eq("user_id", userId)
    .order("occurred_on", { ascending: false })
    .limit(limit);
  if (error) {
    warnFinance("listFinanceTransactions", error.message);
    return [];
  }
  return (data ?? []) as FinanceTransaction[];
}

export async function listFinanceRecurringPayments(
  supabase: SB,
  userId: string,
): Promise<FinanceRecurringPayment[]> {
  const { data, error } = await supabase
    .from("finance_recurring_payments")
    .select("*")
    .eq("user_id", userId)
    .eq("is_canceled", false)
    .order("next_due_on", { ascending: true, nullsFirst: false });
  if (error) {
    warnFinance("listFinanceRecurringPayments", error.message);
    return [];
  }
  return (data ?? []) as FinanceRecurringPayment[];
}

export async function listFinanceSubscriptions(
  supabase: SB,
  userId: string,
): Promise<FinanceSubscription[]> {
  const { data, error } = await supabase
    .from("finance_subscriptions")
    .select("*")
    .eq("user_id", userId)
    .order("service_name");
  if (error) {
    warnFinance("listFinanceSubscriptions", error.message);
    return [];
  }
  return (data ?? []) as FinanceSubscription[];
}

export async function listFinanceSavingsGoals(
  supabase: SB,
  userId: string,
): Promise<FinanceSavingsGoal[]> {
  const { data, error } = await supabase
    .from("finance_savings_goals")
    .select("*")
    .eq("user_id", userId)
    .order("priority", { ascending: false });
  if (error) {
    warnFinance("listFinanceSavingsGoals", error.message);
    return [];
  }
  return (data ?? []) as FinanceSavingsGoal[];
}

export async function listFinanceDebts(
  supabase: SB,
  userId: string,
  opts?: { kind?: FinanceDebtKind },
): Promise<FinanceDebt[]> {
  let q = supabase.from("finance_debts").select("*").eq("user_id", userId);
  if (opts?.kind) {
    q = q.eq("kind", opts.kind);
  }
  const { data, error } = await q.order("name");
  if (error) {
    warnFinance("listFinanceDebts", error.message);
    return [];
  }
  return (data ?? []).map((row) => {
    const r = row as FinanceDebt;
    const kind: FinanceDebtKind =
      r.kind === "owed_to_me" ? "owed_to_me" : "i_owe";
    return { ...r, kind };
  });
}

export async function listFinanceBudgets(
  supabase: SB,
  userId: string,
): Promise<FinanceBudget[]> {
  const { data, error } = await supabase
    .from("finance_budgets")
    .select("*")
    .eq("user_id", userId)
    .order("period_start", { ascending: false });
  if (error) {
    warnFinance("listFinanceBudgets", error.message);
    return [];
  }
  return (data ?? []) as FinanceBudget[];
}

export async function listFinanceReceipts(
  supabase: SB,
  userId: string,
): Promise<FinanceReceipt[]> {
  const { data, error } = await supabase
    .from("finance_receipts")
    .select("*")
    .eq("user_id", userId)
    .order("uploaded_at", { ascending: false });
  if (error) {
    warnFinance("listFinanceReceipts", error.message);
    return [];
  }
  return (data ?? []) as FinanceReceipt[];
}

export async function listFinanceReviews(
  supabase: SB,
  userId: string,
): Promise<FinanceReview[]> {
  const { data, error } = await supabase
    .from("finance_reviews")
    .select("*")
    .eq("user_id", userId)
    .order("period_start", { ascending: false });
  if (error) {
    warnFinance("listFinanceReviews", error.message);
    return [];
  }
  return (data ?? []) as FinanceReview[];
}

export async function listFinanceImportBatches(
  supabase: SB,
  userId: string,
): Promise<FinanceImportBatch[]> {
  const { data, error } = await supabase
    .from("finance_import_batches")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) {
    warnFinance("listFinanceImportBatches", error.message);
    return [];
  }
  return (data ?? []) as FinanceImportBatch[];
}

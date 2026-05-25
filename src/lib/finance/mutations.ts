"use server";

import { revalidatePath } from "next/cache";

import { requireUser } from "@/lib/auth";
import type {
  FinanceAccountType,
  FinanceDebtKind,
  FinanceDebtStrategy,
  FinanceRecurringFrequency,
  FinanceSubscriptionStatus,
  FinanceTransactionType,
} from "@/types/finance";

export async function createFinanceAccount(input: {
  name: string;
  type: FinanceAccountType;
  institution?: string | null;
  currency: string;
  current_balance: number;
  starting_balance: number;
  notes?: string | null;
}) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("finance_accounts").insert({
    user_id: user.id,
    name: input.name.trim(),
    type: input.type,
    institution: input.institution ?? null,
    currency: input.currency.trim(),
    current_balance: input.current_balance,
    starting_balance: input.starting_balance,
    notes: input.notes ?? null,
  });
  if (error) throw error;
  revalidatePath("/finance");
  revalidatePath("/finance/accounts");
}

export async function createFinanceTransaction(input: {
  account_id: string;
  occurred_on: string;
  description: string;
  amount: number;
  type: FinanceTransactionType;
  category_id?: string | null;
  merchant_label?: string | null;
  notes?: string | null;
  tax_relevant?: boolean;
}) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("finance_transactions").insert({
    user_id: user.id,
    account_id: input.account_id,
    occurred_on: input.occurred_on,
    description: input.description.trim(),
    amount: input.amount,
    type: input.type,
    category_id: input.category_id ?? null,
    merchant_label: input.merchant_label ?? null,
    notes: input.notes ?? null,
    tax_relevant: input.tax_relevant ?? false,
  });
  if (error) throw error;
  revalidatePath("/finance");
  revalidatePath("/finance/transactions");
}

export async function deleteFinanceTransaction(id: string) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("finance_transactions")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) throw error;
  revalidatePath("/finance");
  revalidatePath("/finance/transactions");
  revalidatePath("/finance/dashboard");
  revalidatePath("/finance/tax-center");
  revalidatePath("/finance/cash-flow");
  revalidatePath("/finance/budgets");
}

export async function createFinanceSubscription(input: {
  service_name: string;
  monthly_equivalent: number;
  billing_frequency: FinanceRecurringFrequency;
  next_billing_on?: string | null;
  category_id?: string | null;
  cancellation_url?: string | null;
  importance_rating?: number | null;
  usage_rating?: number | null;
  status: FinanceSubscriptionStatus;
  notes?: string | null;
}) {
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("finance_subscriptions").insert({
    user_id: user.id,
    service_name: input.service_name.trim(),
    monthly_equivalent: input.monthly_equivalent,
    billing_frequency: input.billing_frequency,
    next_billing_on: input.next_billing_on ?? null,
    category_id: input.category_id ?? null,
    cancellation_url: input.cancellation_url?.trim() || null,
    importance_rating: input.importance_rating ?? null,
    usage_rating: input.usage_rating ?? null,
    status: input.status,
    notes: input.notes?.trim() || null,
  });
  if (error) throw error;
  revalidatePath("/finance");
  revalidatePath("/finance/dashboard");
  revalidatePath("/finance/subscriptions");
}

export async function createFinanceDebt(input: {
  kind?: FinanceDebtKind;
  name: string;
  original_balance: number;
  current_balance: number;
  interest_rate?: number | null;
  minimum_payment?: number | null;
  due_day?: number | null;
  payoff_strategy: FinanceDebtStrategy;
  linked_account_id?: string | null;
  notes?: string | null;
}) {
  const { supabase, user } = await requireUser();
  const kind = input.kind ?? "i_owe";
  const { error } = await supabase.from("finance_debts").insert({
    user_id: user.id,
    kind,
    name: input.name.trim(),
    original_balance: input.original_balance,
    current_balance: input.current_balance,
    interest_rate: input.interest_rate ?? null,
    minimum_payment: input.minimum_payment ?? null,
    due_day: input.due_day ?? null,
    payoff_strategy: input.payoff_strategy,
    linked_account_id: input.linked_account_id ?? null,
    notes: input.notes?.trim() || null,
  });
  if (error) throw error;
  revalidatePath("/finance");
  revalidatePath("/finance/dashboard");
  revalidatePath("/finance/debt");
  revalidatePath("/finance/net-worth");
}

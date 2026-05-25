/** Domain aliases — DB tables use `finance_*` prefix (see migrations). */

export type FinanceAccountType =
  | "checking"
  | "savings"
  | "credit_card"
  | "cash"
  | "investment"
  | "loan"
  | "mortgage"
  | "student_loan"
  | "business"
  | "other_asset"
  | "other_liability";

export type FinanceTransactionType =
  | "income"
  | "expense"
  | "transfer"
  | "adjustment";

export type FinanceTransactionSource = "manual" | "imported" | "api";

export type FinanceClearedStatus = "uncleared" | "cleared" | "reconciled";

export type FinanceRecurringFrequency =
  | "weekly"
  | "biweekly"
  | "monthly"
  | "quarterly"
  | "semiannual"
  | "annual"
  | "custom";

export type FinanceSubscriptionStatus = "keep" | "review" | "cancel";

export type FinanceDebtStrategy = "snowball" | "avalanche" | "custom";

/** i_owe: liabilities; owed_to_me: receivables (others owe you). */
export type FinanceDebtKind = "i_owe" | "owed_to_me";

export type FinanceImportMatchStatus =
  | "pending"
  | "matched"
  | "duplicate"
  | "skipped"
  | "new";

export type FinanceReviewPeriod = "weekly" | "monthly";

export type FinanceAccount = {
  id: string;
  user_id: string;
  name: string;
  type: FinanceAccountType;
  institution: string | null;
  currency: string;
  current_balance: string;
  starting_balance: string;
  notes: string | null;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
};

export type FinanceCategory = {
  id: string;
  user_id: string;
  parent_id: string | null;
  name: string;
  group_key: string;
  sort_order: number;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
};

export type FinanceTransaction = {
  id: string;
  user_id: string;
  account_id: string;
  category_id: string | null;
  merchant_id: string | null;
  transfer_pair_id: string | null;
  counterparty_account_id: string | null;
  occurred_on: string;
  description: string;
  merchant_label: string | null;
  amount: string;
  type: FinanceTransactionType;
  notes: string | null;
  receipt_attachment_url: string | null;
  is_recurring: boolean;
  tax_relevant: boolean;
  cleared_status: FinanceClearedStatus;
  source: FinanceTransactionSource;
  created_at: string;
  updated_at: string;
};

export type FinanceBudget = {
  id: string;
  user_id: string;
  period_start: string;
  period_end: string;
  rollover_enabled: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type FinanceRecurringPayment = {
  id: string;
  user_id: string;
  name: string;
  amount: string;
  frequency: FinanceRecurringFrequency;
  next_due_on: string | null;
  category_id: string | null;
  account_id: string | null;
  auto_pay: boolean;
  reminder_days_before: number | null;
  is_canceled: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type FinanceSubscription = {
  id: string;
  user_id: string;
  service_name: string;
  monthly_equivalent: string;
  billing_frequency: FinanceRecurringFrequency;
  next_billing_on: string | null;
  category_id: string | null;
  cancellation_url: string | null;
  importance_rating: number | null;
  usage_rating: number | null;
  status: FinanceSubscriptionStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type FinanceSavingsGoal = {
  id: string;
  user_id: string;
  name: string;
  target_amount: string;
  current_amount: string;
  target_date: string | null;
  linked_account_id: string | null;
  priority: number;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type FinanceDebt = {
  id: string;
  user_id: string;
  name: string;
  kind: FinanceDebtKind;
  original_balance: string;
  current_balance: string;
  interest_rate: string | null;
  minimum_payment: string | null;
  due_day: number | null;
  payoff_strategy: FinanceDebtStrategy;
  linked_account_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type FinanceReceipt = {
  id: string;
  user_id: string;
  file_url: string;
  vendor: string | null;
  transaction_id: string | null;
  amount: string | null;
  receipt_on: string | null;
  notes: string | null;
  tax_relevant: boolean;
  uploaded_at: string;
  created_at: string;
  updated_at: string;
};

export type FinanceReview = {
  id: string;
  user_id: string;
  period: FinanceReviewPeriod;
  period_start: string;
  period_end: string;
  notes: string | null;
  spending_observations: string | null;
  action_items: string | null;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
};

export type FinanceImportBatch = {
  id: string;
  user_id: string;
  source_provider: string;
  external_item_id: string | null;
  file_name: string | null;
  status: string;
  raw_meta: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type FinanceTag = {
  id: string;
  user_id: string;
  name: string;
  color: string | null;
  created_at: string;
  updated_at: string;
};

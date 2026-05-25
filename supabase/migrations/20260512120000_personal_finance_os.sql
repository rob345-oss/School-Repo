-- Personal Finance OS — schema, RLS, default categories
-- Amounts: finance_transactions.amount is signed numeric (major units): income > 0, expense < 0, transfer out negative on source account row, adjustment either sign.
-- Tags: finance_tags / finance_transaction_tags (public.tags is reserved for School Repo)

-- —— Enums ——
do $$ begin
  create type public.finance_account_type as enum (
    'checking', 'savings', 'credit_card', 'cash', 'investment', 'loan', 'mortgage',
    'student_loan', 'business', 'other_asset', 'other_liability'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.finance_transaction_type as enum (
    'income', 'expense', 'transfer', 'adjustment'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.finance_transaction_source as enum ('manual', 'imported', 'api');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.finance_cleared_status as enum ('uncleared', 'cleared', 'reconciled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.finance_recurring_frequency as enum (
    'weekly', 'biweekly', 'monthly', 'quarterly', 'semiannual', 'annual', 'custom'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.finance_subscription_status as enum ('keep', 'review', 'cancel');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.finance_debt_strategy as enum ('snowball', 'avalanche', 'custom');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.finance_import_match_status as enum (
    'pending', 'matched', 'duplicate', 'skipped', 'new'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.finance_review_period as enum ('weekly', 'monthly');
exception when duplicate_object then null; end $$;

-- —— finance_accounts ——
create table if not exists public.finance_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  type public.finance_account_type not null,
  institution text,
  currency text not null default 'USD',
  current_balance numeric(19, 4) not null default 0,
  starting_balance numeric(19, 4) not null default 0,
  notes text,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_accounts_user_id_idx on public.finance_accounts (user_id);
create index if not exists finance_accounts_user_archived_idx on public.finance_accounts (user_id, is_archived);

create trigger finance_accounts_updated_at before update on public.finance_accounts
for each row execute function public.set_updated_at();

-- —— finance_categories (chart-style; group_key = high-level bucket) ——
create table if not exists public.finance_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  parent_id uuid references public.finance_categories (id) on delete cascade,
  name text not null,
  group_key text not null,
  sort_order int not null default 0,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_categories_user_id_idx on public.finance_categories (user_id);
create index if not exists finance_categories_user_group_idx on public.finance_categories (user_id, group_key);
create index if not exists finance_categories_parent_idx on public.finance_categories (parent_id);

create trigger finance_categories_updated_at before update on public.finance_categories
for each row execute function public.set_updated_at();

-- —— finance_merchants ——
create table if not exists public.finance_merchants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  normalized_name text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists finance_merchants_user_lower_name_idx
  on public.finance_merchants (user_id, lower(name));

create index if not exists finance_merchants_user_id_idx on public.finance_merchants (user_id);

create trigger finance_merchants_updated_at before update on public.finance_merchants
for each row execute function public.set_updated_at();

-- —— finance_transactions ——
create table if not exists public.finance_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  account_id uuid not null references public.finance_accounts (id) on delete cascade,
  category_id uuid references public.finance_categories (id) on delete set null,
  merchant_id uuid references public.finance_merchants (id) on delete set null,
  transfer_pair_id uuid,
  counterparty_account_id uuid references public.finance_accounts (id) on delete set null,
  occurred_on date not null,
  description text not null default '',
  merchant_label text,
  amount numeric(19, 4) not null,
  type public.finance_transaction_type not null,
  notes text,
  receipt_attachment_url text,
  is_recurring boolean not null default false,
  tax_relevant boolean not null default false,
  cleared_status public.finance_cleared_status not null default 'uncleared',
  source public.finance_transaction_source not null default 'manual',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_transactions_user_id_idx on public.finance_transactions (user_id);
create index if not exists finance_transactions_user_date_idx on public.finance_transactions (user_id, occurred_on desc);
create index if not exists finance_transactions_account_idx on public.finance_transactions (account_id);
create index if not exists finance_transactions_category_idx on public.finance_transactions (category_id);
create index if not exists finance_transactions_transfer_pair_idx on public.finance_transactions (transfer_pair_id);

create trigger finance_transactions_updated_at before update on public.finance_transactions
for each row execute function public.set_updated_at();

-- —— finance_transaction_splits ——
create table if not exists public.finance_transaction_splits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  transaction_id uuid not null references public.finance_transactions (id) on delete cascade,
  category_id uuid not null references public.finance_categories (id) on delete restrict,
  amount numeric(19, 4) not null,
  notes text,
  tax_relevant boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_transaction_splits_tx_idx on public.finance_transaction_splits (transaction_id);
create index if not exists finance_transaction_splits_user_idx on public.finance_transaction_splits (user_id);

create trigger finance_transaction_splits_updated_at before update on public.finance_transaction_splits
for each row execute function public.set_updated_at();

-- —— finance_tags / finance_transaction_tags ——
create table if not exists public.finance_tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists finance_tags_user_lower_name_idx
  on public.finance_tags (user_id, lower(name));

create index if not exists finance_tags_user_id_idx on public.finance_tags (user_id);

create trigger finance_tags_updated_at before update on public.finance_tags
for each row execute function public.set_updated_at();

create table if not exists public.finance_transaction_tags (
  transaction_id uuid not null references public.finance_transactions (id) on delete cascade,
  tag_id uuid not null references public.finance_tags (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (transaction_id, tag_id)
);

create index if not exists finance_transaction_tags_user_idx on public.finance_transaction_tags (user_id);

-- —— finance_budgets ——
create table if not exists public.finance_budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  period_start date not null,
  period_end date not null,
  rollover_enabled boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, period_start, period_end)
);

create index if not exists finance_budgets_user_idx on public.finance_budgets (user_id);

create trigger finance_budgets_updated_at before update on public.finance_budgets
for each row execute function public.set_updated_at();

create table if not exists public.finance_budget_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  budget_id uuid not null references public.finance_budgets (id) on delete cascade,
  category_id uuid not null references public.finance_categories (id) on delete cascade,
  target_amount numeric(19, 4) not null default 0,
  rollover_amount numeric(19, 4) not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (budget_id, category_id)
);

create index if not exists finance_budget_categories_budget_idx on public.finance_budget_categories (budget_id);
create index if not exists finance_budget_categories_user_idx on public.finance_budget_categories (user_id);

create trigger finance_budget_categories_updated_at before update on public.finance_budget_categories
for each row execute function public.set_updated_at();

-- —— finance_recurring_payments (bills) ——
create table if not exists public.finance_recurring_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  amount numeric(19, 4) not null,
  frequency public.finance_recurring_frequency not null default 'monthly',
  next_due_on date,
  category_id uuid references public.finance_categories (id) on delete set null,
  account_id uuid references public.finance_accounts (id) on delete set null,
  auto_pay boolean not null default false,
  reminder_days_before int,
  is_canceled boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_recurring_payments_user_idx on public.finance_recurring_payments (user_id);
create index if not exists finance_recurring_payments_next_due_idx on public.finance_recurring_payments (user_id, next_due_on);

create trigger finance_recurring_payments_updated_at before update on public.finance_recurring_payments
for each row execute function public.set_updated_at();

-- —— finance_subscriptions ——
create table if not exists public.finance_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  service_name text not null,
  monthly_equivalent numeric(19, 4) not null default 0,
  billing_frequency public.finance_recurring_frequency not null default 'monthly',
  next_billing_on date,
  category_id uuid references public.finance_categories (id) on delete set null,
  cancellation_url text,
  importance_rating smallint check (importance_rating between 1 and 5),
  usage_rating smallint check (usage_rating between 1 and 5),
  status public.finance_subscription_status not null default 'review',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_subscriptions_user_idx on public.finance_subscriptions (user_id);

create trigger finance_subscriptions_updated_at before update on public.finance_subscriptions
for each row execute function public.set_updated_at();

-- —— finance_savings_goals ——
create table if not exists public.finance_savings_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  target_amount numeric(19, 4) not null,
  current_amount numeric(19, 4) not null default 0,
  target_date date,
  linked_account_id uuid references public.finance_accounts (id) on delete set null,
  priority smallint not null default 0,
  status text not null default 'active',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_savings_goals_user_idx on public.finance_savings_goals (user_id);

create trigger finance_savings_goals_updated_at before update on public.finance_savings_goals
for each row execute function public.set_updated_at();

-- —— finance_debts ——
create table if not exists public.finance_debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  original_balance numeric(19, 4) not null,
  current_balance numeric(19, 4) not null,
  interest_rate numeric(8, 5),
  minimum_payment numeric(19, 4),
  due_day smallint check (due_day is null or (due_day >= 1 and due_day <= 31)),
  payoff_strategy public.finance_debt_strategy not null default 'avalanche',
  linked_account_id uuid references public.finance_accounts (id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_debts_user_idx on public.finance_debts (user_id);

create trigger finance_debts_updated_at before update on public.finance_debts
for each row execute function public.set_updated_at();

-- —— finance_receipts ——
create table if not exists public.finance_receipts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  file_url text not null,
  vendor text,
  transaction_id uuid references public.finance_transactions (id) on delete set null,
  amount numeric(19, 4),
  receipt_on date,
  notes text,
  tax_relevant boolean not null default false,
  uploaded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_receipts_user_idx on public.finance_receipts (user_id);

create trigger finance_receipts_updated_at before update on public.finance_receipts
for each row execute function public.set_updated_at();

-- —— finance_reviews ——
create table if not exists public.finance_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  period public.finance_review_period not null,
  period_start date not null,
  period_end date not null,
  notes text,
  spending_observations text,
  action_items text,
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_reviews_user_idx on public.finance_reviews (user_id);

create trigger finance_reviews_updated_at before update on public.finance_reviews
for each row execute function public.set_updated_at();

create table if not exists public.finance_review_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  review_id uuid not null references public.finance_reviews (id) on delete cascade,
  label text not null,
  sort_order int not null default 0,
  is_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_review_items_review_idx on public.finance_review_items (review_id);
create index if not exists finance_review_items_user_idx on public.finance_review_items (user_id);

create trigger finance_review_items_updated_at before update on public.finance_review_items
for each row execute function public.set_updated_at();

-- —— Imports ——
create table if not exists public.finance_import_batches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  source_provider text not null default 'csv',
  external_item_id text,
  file_name text,
  status text not null default 'open',
  raw_meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_import_batches_user_idx on public.finance_import_batches (user_id);

create trigger finance_import_batches_updated_at before update on public.finance_import_batches
for each row execute function public.set_updated_at();

create table if not exists public.finance_imported_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  batch_id uuid not null references public.finance_import_batches (id) on delete cascade,
  occurred_on date,
  description text,
  amount numeric(19, 4),
  raw_payload jsonb not null default '{}'::jsonb,
  match_status public.finance_import_match_status not null default 'pending',
  duplicate_of_transaction_id uuid references public.finance_transactions (id) on delete set null,
  matched_transaction_id uuid references public.finance_transactions (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_imported_transactions_batch_idx on public.finance_imported_transactions (batch_id);
create index if not exists finance_imported_transactions_user_idx on public.finance_imported_transactions (user_id);

create trigger finance_imported_transactions_updated_at before update on public.finance_imported_transactions
for each row execute function public.set_updated_at();

-- —— finance_audit_log ——
create table if not exists public.finance_audit_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  entity_type text not null,
  entity_id uuid not null,
  action text not null,
  diff jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists finance_audit_log_user_idx on public.finance_audit_log (user_id, created_at desc);

create trigger finance_audit_log_updated_at before update on public.finance_audit_log
for each row execute function public.set_updated_at();

-- —— Default categories (idempotent) ——
create or replace function public.finance_seed_default_categories(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  g text;
  parent_id uuid;
  ord int := 0;
  grp_names text[] := array[
    'Income','Housing','Utilities','Food','Transportation','Health','Insurance','Debt',
    'Education','Personal','Entertainment','Subscriptions','Giving','Savings','Investments',
    'Taxes','Business','Miscellaneous'
  ];
begin
  foreach g in array grp_names
  loop
    ord := ord + 1;
    insert into public.finance_categories (user_id, parent_id, name, group_key, sort_order)
    select p_user_id, null, g, g, ord
    where not exists (
      select 1 from public.finance_categories c
      where c.user_id = p_user_id and c.parent_id is null and c.group_key = g and c.name = g
    );
  end loop;

  foreach g in array array['Housing','Food','Transportation','Subscriptions']
  loop
    select id into parent_id from public.finance_categories
    where user_id = p_user_id and parent_id is null and group_key = g and name = g
    limit 1;

    if parent_id is null then
      continue;
    end if;

    if g = 'Housing' then
      insert into public.finance_categories (user_id, parent_id, name, group_key, sort_order)
      select p_user_id, parent_id, v.nm, g, v.ord
      from (values ('Rent',1), ('Mortgage',2)) as v(nm, ord)
      where not exists (
        select 1 from public.finance_categories c
        where c.user_id = p_user_id and c.parent_id = parent_id and c.name = v.nm
      );
    elsif g = 'Food' then
      insert into public.finance_categories (user_id, parent_id, name, group_key, sort_order)
      select p_user_id, parent_id, v.nm, g, v.ord
      from (values ('Groceries',1), ('Restaurants',2)) as v(nm, ord)
      where not exists (
        select 1 from public.finance_categories c
        where c.user_id = p_user_id and c.parent_id = parent_id and c.name = v.nm
      );
    elsif g = 'Transportation' then
      insert into public.finance_categories (user_id, parent_id, name, group_key, sort_order)
      select p_user_id, parent_id, v.nm, g, v.ord
      from (values ('Gas',1), ('Transit',2)) as v(nm, ord)
      where not exists (
        select 1 from public.finance_categories c
        where c.user_id = p_user_id and c.parent_id = parent_id and c.name = v.nm
      );
    elsif g = 'Subscriptions' then
      insert into public.finance_categories (user_id, parent_id, name, group_key, sort_order)
      select p_user_id, parent_id, v.nm, g, v.ord
      from (values ('Streaming',1), ('Software',2)) as v(nm, ord)
      where not exists (
        select 1 from public.finance_categories c
        where c.user_id = p_user_id and c.parent_id = parent_id and c.name = v.nm
      );
    end if;
  end loop;
end;
$$;

-- —— Bootstrap categories on signup ——
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    nullif(
      trim(
        coalesce(
          new.raw_user_meta_data->>'full_name',
          nullif(split_part(coalesce(new.email, ''), '@', 1), '')
        )
      ),
      ''
    )
  )
  on conflict (id) do nothing;

  perform public.finance_seed_default_categories(new.id);
  return new;
end;
$$;

-- Idempotent category seed for the signed-in user (no arbitrary UUID argument).
create or replace function public.finance_seed_my_categories()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;
  perform public.finance_seed_default_categories(auth.uid());
end;
$$;

grant execute on function public.finance_seed_my_categories() to authenticated;

-- —— RLS ——
alter table public.finance_accounts enable row level security;
alter table public.finance_categories enable row level security;
alter table public.finance_merchants enable row level security;
alter table public.finance_transactions enable row level security;
alter table public.finance_transaction_splits enable row level security;
alter table public.finance_tags enable row level security;
alter table public.finance_transaction_tags enable row level security;
alter table public.finance_budgets enable row level security;
alter table public.finance_budget_categories enable row level security;
alter table public.finance_recurring_payments enable row level security;
alter table public.finance_subscriptions enable row level security;
alter table public.finance_savings_goals enable row level security;
alter table public.finance_debts enable row level security;
alter table public.finance_receipts enable row level security;
alter table public.finance_reviews enable row level security;
alter table public.finance_review_items enable row level security;
alter table public.finance_import_batches enable row level security;
alter table public.finance_imported_transactions enable row level security;
alter table public.finance_audit_log enable row level security;

-- finance_accounts
create policy finance_accounts_select on public.finance_accounts for select using (auth.uid() = user_id);
create policy finance_accounts_ins on public.finance_accounts for insert with check (auth.uid() = user_id);
create policy finance_accounts_upd on public.finance_accounts for update using (auth.uid() = user_id);
create policy finance_accounts_del on public.finance_accounts for delete using (auth.uid() = user_id);

-- finance_categories
create policy finance_categories_select on public.finance_categories for select using (auth.uid() = user_id);
create policy finance_categories_ins on public.finance_categories for insert with check (auth.uid() = user_id);
create policy finance_categories_upd on public.finance_categories for update using (auth.uid() = user_id);
create policy finance_categories_del on public.finance_categories for delete using (auth.uid() = user_id);

-- finance_merchants
create policy finance_merchants_select on public.finance_merchants for select using (auth.uid() = user_id);
create policy finance_merchants_ins on public.finance_merchants for insert with check (auth.uid() = user_id);
create policy finance_merchants_upd on public.finance_merchants for update using (auth.uid() = user_id);
create policy finance_merchants_del on public.finance_merchants for delete using (auth.uid() = user_id);

-- finance_transactions
create policy finance_transactions_select on public.finance_transactions for select using (auth.uid() = user_id);
create policy finance_transactions_ins on public.finance_transactions for insert with check (auth.uid() = user_id);
create policy finance_transactions_upd on public.finance_transactions for update using (auth.uid() = user_id);
create policy finance_transactions_del on public.finance_transactions for delete using (auth.uid() = user_id);

-- finance_transaction_splits
create policy finance_splits_select on public.finance_transaction_splits for select using (auth.uid() = user_id);
create policy finance_splits_ins on public.finance_transaction_splits for insert with check (auth.uid() = user_id);
create policy finance_splits_upd on public.finance_transaction_splits for update using (auth.uid() = user_id);
create policy finance_splits_del on public.finance_transaction_splits for delete using (auth.uid() = user_id);

-- finance_tags
create policy finance_tags_select on public.finance_tags for select using (auth.uid() = user_id);
create policy finance_tags_ins on public.finance_tags for insert with check (auth.uid() = user_id);
create policy finance_tags_upd on public.finance_tags for update using (auth.uid() = user_id);
create policy finance_tags_del on public.finance_tags for delete using (auth.uid() = user_id);

-- finance_transaction_tags
create policy finance_tx_tags_select on public.finance_transaction_tags for select using (auth.uid() = user_id);
create policy finance_tx_tags_ins on public.finance_transaction_tags for insert with check (auth.uid() = user_id);
create policy finance_tx_tags_del on public.finance_transaction_tags for delete using (auth.uid() = user_id);

-- finance_budgets
create policy finance_budgets_select on public.finance_budgets for select using (auth.uid() = user_id);
create policy finance_budgets_ins on public.finance_budgets for insert with check (auth.uid() = user_id);
create policy finance_budgets_upd on public.finance_budgets for update using (auth.uid() = user_id);
create policy finance_budgets_del on public.finance_budgets for delete using (auth.uid() = user_id);

-- finance_budget_categories
create policy finance_budget_cat_select on public.finance_budget_categories for select using (auth.uid() = user_id);
create policy finance_budget_cat_ins on public.finance_budget_categories for insert with check (auth.uid() = user_id);
create policy finance_budget_cat_upd on public.finance_budget_categories for update using (auth.uid() = user_id);
create policy finance_budget_cat_del on public.finance_budget_categories for delete using (auth.uid() = user_id);

-- finance_recurring_payments
create policy finance_bills_select on public.finance_recurring_payments for select using (auth.uid() = user_id);
create policy finance_bills_ins on public.finance_recurring_payments for insert with check (auth.uid() = user_id);
create policy finance_bills_upd on public.finance_recurring_payments for update using (auth.uid() = user_id);
create policy finance_bills_del on public.finance_recurring_payments for delete using (auth.uid() = user_id);

-- finance_subscriptions
create policy finance_subs_select on public.finance_subscriptions for select using (auth.uid() = user_id);
create policy finance_subs_ins on public.finance_subscriptions for insert with check (auth.uid() = user_id);
create policy finance_subs_upd on public.finance_subscriptions for update using (auth.uid() = user_id);
create policy finance_subs_del on public.finance_subscriptions for delete using (auth.uid() = user_id);

-- finance_savings_goals
create policy finance_goals_select on public.finance_savings_goals for select using (auth.uid() = user_id);
create policy finance_goals_ins on public.finance_savings_goals for insert with check (auth.uid() = user_id);
create policy finance_goals_upd on public.finance_savings_goals for update using (auth.uid() = user_id);
create policy finance_goals_del on public.finance_savings_goals for delete using (auth.uid() = user_id);

-- finance_debts
create policy finance_debts_select on public.finance_debts for select using (auth.uid() = user_id);
create policy finance_debts_ins on public.finance_debts for insert with check (auth.uid() = user_id);
create policy finance_debts_upd on public.finance_debts for update using (auth.uid() = user_id);
create policy finance_debts_del on public.finance_debts for delete using (auth.uid() = user_id);

-- finance_receipts
create policy finance_receipts_select on public.finance_receipts for select using (auth.uid() = user_id);
create policy finance_receipts_ins on public.finance_receipts for insert with check (auth.uid() = user_id);
create policy finance_receipts_upd on public.finance_receipts for update using (auth.uid() = user_id);
create policy finance_receipts_del on public.finance_receipts for delete using (auth.uid() = user_id);

-- finance_reviews
create policy finance_reviews_select on public.finance_reviews for select using (auth.uid() = user_id);
create policy finance_reviews_ins on public.finance_reviews for insert with check (auth.uid() = user_id);
create policy finance_reviews_upd on public.finance_reviews for update using (auth.uid() = user_id);
create policy finance_reviews_del on public.finance_reviews for delete using (auth.uid() = user_id);

-- finance_review_items
create policy finance_review_items_select on public.finance_review_items for select using (auth.uid() = user_id);
create policy finance_review_items_ins on public.finance_review_items for insert with check (auth.uid() = user_id);
create policy finance_review_items_upd on public.finance_review_items for update using (auth.uid() = user_id);
create policy finance_review_items_del on public.finance_review_items for delete using (auth.uid() = user_id);

-- finance_import_batches
create policy finance_imp_batch_select on public.finance_import_batches for select using (auth.uid() = user_id);
create policy finance_imp_batch_ins on public.finance_import_batches for insert with check (auth.uid() = user_id);
create policy finance_imp_batch_upd on public.finance_import_batches for update using (auth.uid() = user_id);
create policy finance_imp_batch_del on public.finance_import_batches for delete using (auth.uid() = user_id);

-- finance_imported_transactions
create policy finance_imp_tx_select on public.finance_imported_transactions for select using (auth.uid() = user_id);
create policy finance_imp_tx_ins on public.finance_imported_transactions for insert with check (auth.uid() = user_id);
create policy finance_imp_tx_upd on public.finance_imported_transactions for update using (auth.uid() = user_id);
create policy finance_imp_tx_del on public.finance_imported_transactions for delete using (auth.uid() = user_id);

-- finance_audit_log
create policy finance_audit_select on public.finance_audit_log for select using (auth.uid() = user_id);
create policy finance_audit_ins on public.finance_audit_log for insert with check (auth.uid() = user_id);
create policy finance_audit_upd on public.finance_audit_log for update using (auth.uid() = user_id);
create policy finance_audit_del on public.finance_audit_log for delete using (auth.uid() = user_id);

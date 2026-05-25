-- Distinguish liabilities (amounts you owe) from receivables (amounts others owe you).

do $$
begin
  create type public.finance_debt_kind as enum ('i_owe', 'owed_to_me');
exception
  when duplicate_object then null;
end
$$;

alter table public.finance_debts
  add column if not exists kind public.finance_debt_kind not null default 'i_owe';

comment on column public.finance_debts.kind is 'i_owe: you repay; owed_to_me: collectible / personal loan out.';

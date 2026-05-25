-- Per-entry calories and logged_at for nutrition_logs (daily tallies in app).
-- favorite_meals: typical calories on saved templates.

alter table public.nutrition_logs
  add column if not exists logged_at timestamptz;

update public.nutrition_logs
set logged_at = coalesce(logged_at, created_at)
where logged_at is null;

alter table public.nutrition_logs
  alter column logged_at set default now(),
  alter column logged_at set not null;

alter table public.nutrition_logs
  add column if not exists calories integer;

update public.nutrition_logs
set calories = 0
where calories is null;

alter table public.nutrition_logs
  alter column calories set default 0,
  alter column calories set not null;

alter table public.favorite_meals
  add column if not exists calories integer;

update public.favorite_meals
set calories = 0
where calories is null;

alter table public.favorite_meals
  alter column calories set default 0,
  alter column calories set not null;

create index if not exists nutrition_logs_user_logged_at_idx
  on public.nutrition_logs (user_id, logged_at desc);

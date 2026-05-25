-- habit_logs may exist from an older partial deploy where CREATE TABLE IF NOT EXISTS
-- skipped columns defined in 0004_growth_os.sql. PostgREST then has no logged_date.
alter table public.habit_logs
  add column if not exists logged_date date;

update public.habit_logs hl
set logged_date = (hl.created_at at time zone 'utc')::date
where hl.logged_date is null
  and exists (
    select 1
    from information_schema.columns c
    where c.table_schema = 'public'
      and c.table_name = 'habit_logs'
      and c.column_name = 'created_at'
  );

update public.habit_logs
set logged_date = (timezone('utc', now()))::date
where logged_date is null;

alter table public.habit_logs
  alter column logged_date set default (timezone('utc', now()))::date;

alter table public.habit_logs
  alter column logged_date set not null;

create unique index if not exists habit_logs_habit_id_logged_date_key
  on public.habit_logs (habit_id, logged_date);

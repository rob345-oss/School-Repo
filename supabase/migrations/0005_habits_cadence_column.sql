-- Habits created before 0004 included `cadence`; older DBs may lack it (PostgREST PGRST204).
alter table public.habits
  add column if not exists cadence text not null default 'daily';

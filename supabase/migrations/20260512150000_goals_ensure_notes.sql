-- Ensure public.goals has notes (fixes PGRST204 when goals predates 0004_growth_os notes column).
alter table public.goals add column if not exists notes text;

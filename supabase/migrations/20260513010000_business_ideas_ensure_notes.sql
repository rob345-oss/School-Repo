-- Ensure public.business_ideas matches growth UI columns (fixes PGRST204 on older rows / partial tables).
alter table public.business_ideas add column if not exists problem text;
alter table public.business_ideas add column if not exists solution text;
alter table public.business_ideas add column if not exists notes text;

-- Ironman / training domain: tables, RLS, shared column extensions, training-files storage.
-- Depends on 0001 (profiles, notes, set_updated_at), 0002 (default grants), 0004 (weekly_reviews), 0008 (playbook_steps).

-- ---------------------------------------------------------------------------
-- Shared tables — columns expected by Ironman UI (additive)
-- ---------------------------------------------------------------------------
alter table public.profiles add column if not exists timezone text default 'UTC';
alter table public.profiles add column if not exists unit_system text default 'metric';
alter table public.profiles add column if not exists current_training_phase text;
alter table public.profiles add column if not exists active_race_id uuid;

alter table public.notes add column if not exists body text default '';
alter table public.notes add column if not exists tags text default '';

alter table public.weekly_reviews add column if not exists biggest_win text not null default '';
alter table public.weekly_reviews add column if not exists biggest_challenge text not null default '';
alter table public.weekly_reviews add column if not exists recovery_notes text not null default '';
alter table public.weekly_reviews add column if not exists next_week_focus text not null default '';

-- ---------------------------------------------------------------------------
-- Races (referenced by plans, checklist, profile pointer)
-- ---------------------------------------------------------------------------
create table if not exists public.races (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  race_date date not null,
  location text,
  travel_start date,
  travel_end date,
  taper_start date,
  current_phase text,
  milestones jsonb not null default '[]'::jsonb,
  long_workout_goals text,
  gear_deadlines text,
  travel_notes text,
  morning_of_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger races_updated_at before update on public.races
for each row execute function public.set_updated_at();

create index if not exists races_user_id_idx on public.races (user_id);
create index if not exists races_race_date_idx on public.races (race_date);

-- ---------------------------------------------------------------------------
-- Training plans / weeks / sessions
-- ---------------------------------------------------------------------------
create table if not exists public.training_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null default 'Plan',
  start_date date,
  race_id uuid references public.races (id) on delete set null,
  disclaimer_ack boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger training_plans_updated_at before update on public.training_plans
for each row execute function public.set_updated_at();

create index if not exists training_plans_user_id_idx on public.training_plans (user_id);

create table if not exists public.training_weeks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  plan_id uuid not null references public.training_plans (id) on delete cascade,
  week_index int not null,
  phase text not null default 'base',
  target_swim_hours double precision,
  target_bike_hours double precision,
  target_run_hours double precision,
  target_strength_sessions int,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger training_weeks_updated_at before update on public.training_weeks
for each row execute function public.set_updated_at();

create index if not exists training_weeks_plan_id_idx on public.training_weeks (plan_id);
create index if not exists training_weeks_user_id_idx on public.training_weeks (user_id);

create table if not exists public.training_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  week_id uuid not null references public.training_weeks (id) on delete cascade,
  sport text not null,
  session_type text not null default '',
  day_of_week int not null default 0,
  target_duration_minutes int,
  target_distance_km double precision,
  notes text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger training_sessions_updated_at before update on public.training_sessions
for each row execute function public.set_updated_at();

create index if not exists training_sessions_week_id_idx on public.training_sessions (week_id);
create index if not exists training_sessions_user_id_idx on public.training_sessions (user_id);

-- ---------------------------------------------------------------------------
-- Workouts (calendar / analytics)
-- ---------------------------------------------------------------------------
create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  training_week_id uuid references public.training_weeks (id) on delete set null,
  sport_type text not null
    check (sport_type in ('swim', 'bike', 'run', 'strength', 'mobility', 'rest')),
  scheduled_date date not null,
  start_time text,
  status text not null default 'planned'
    check (status in ('planned', 'completed', 'skipped')),
  planned_duration_minutes int,
  planned_distance_km double precision,
  planned_intensity text,
  planned_rpe int,
  actual_duration_minutes int,
  actual_distance_km double precision,
  actual_intensity text,
  actual_rpe int,
  avg_heart_rate int,
  avg_pace_sec_per_km double precision,
  avg_speed_kmh double precision,
  avg_power_watts int,
  how_felt text,
  pain_injury_notes text,
  lessons_learned text,
  notes text,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger workouts_updated_at before update on public.workouts
for each row execute function public.set_updated_at();

create index if not exists workouts_user_id_idx on public.workouts (user_id);
create index if not exists workouts_scheduled_date_idx on public.workouts (scheduled_date);
create index if not exists workouts_training_week_id_idx on public.workouts (training_week_id);

-- ---------------------------------------------------------------------------
-- Gear, nutrition, research, budget
-- ---------------------------------------------------------------------------
create table if not exists public.gear (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  category text,
  purchase_date date,
  cost_cents int,
  maintenance_notes text,
  replacement_reminder_date date,
  mileage_km double precision,
  hours_used double precision,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger gear_updated_at before update on public.gear
for each row execute function public.set_updated_at();

create index if not exists gear_user_id_idx on public.gear (user_id);

create table if not exists public.nutrition_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  logged_at timestamptz not null default now(),
  calories int not null default 0,
  pre_workout text,
  during_workout text,
  post_workout text,
  hydration text,
  electrolytes text,
  worked_well text,
  did_not_work text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger nutrition_logs_updated_at before update on public.nutrition_logs
for each row execute function public.set_updated_at();

create index if not exists nutrition_logs_user_id_idx on public.nutrition_logs (user_id);
create index if not exists nutrition_logs_user_logged_at_idx on public.nutrition_logs (user_id, logged_at desc);

create table if not exists public.favorite_meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  meal_context text,
  details text,
  calories int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger favorite_meals_updated_at before update on public.favorite_meals
for each row execute function public.set_updated_at();

create index if not exists favorite_meals_user_id_idx on public.favorite_meals (user_id);

create table if not exists public.research_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default '',
  link text,
  category text,
  summary text,
  key_takeaways text,
  action_item text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger research_logs_updated_at before update on public.research_logs
for each row execute function public.set_updated_at();

create index if not exists research_logs_user_id_idx on public.research_logs (user_id);

create table if not exists public.budget_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  category text not null,
  amount_cents int not null default 0,
  spent_on date not null default (timezone('utc', now()))::date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger budget_items_updated_at before update on public.budget_items
for each row execute function public.set_updated_at();

create index if not exists budget_items_user_id_idx on public.budget_items (user_id);

-- ---------------------------------------------------------------------------
-- Race checklist
-- ---------------------------------------------------------------------------
create table if not exists public.race_checklist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  race_id uuid not null references public.races (id) on delete cascade,
  section text not null,
  title text not null,
  sort_order int not null default 0,
  checked boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger race_checklist_items_updated_at before update on public.race_checklist_items
for each row execute function public.set_updated_at();

create index if not exists race_checklist_items_race_id_idx on public.race_checklist_items (race_id);
create index if not exists race_checklist_items_user_id_idx on public.race_checklist_items (user_id);

-- ---------------------------------------------------------------------------
-- Check-ins, injury, simulations, routes, PRs, uploads
-- ---------------------------------------------------------------------------
create table if not exists public.daily_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  checkin_date date not null,
  status text not null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger daily_checkins_updated_at before update on public.daily_checkins
for each row execute function public.set_updated_at();

create index if not exists daily_checkins_user_id_idx on public.daily_checkins (user_id);
create index if not exists daily_checkins_date_idx on public.daily_checkins (checkin_date);

create table if not exists public.injury_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  pain_location text not null default '',
  severity int,
  when_it_appears text,
  gets_worse boolean not null default false,
  notes text,
  logged_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger injury_logs_updated_at before update on public.injury_logs
for each row execute function public.set_updated_at();

create index if not exists injury_logs_user_id_idx on public.injury_logs (user_id);
create index if not exists injury_logs_logged_at_idx on public.injury_logs (logged_at desc);

create table if not exists public.race_simulations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  simulation_type text not null,
  planned_date date,
  fueling_plan text,
  gear_test_notes text,
  post_notes text,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger race_simulations_updated_at before update on public.race_simulations
for each row execute function public.set_updated_at();

create index if not exists race_simulations_user_id_idx on public.race_simulations (user_id);

create table if not exists public.routes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  sport text not null,
  distance_km double precision,
  elevation_m double precision,
  safety_notes text,
  traffic_level text,
  water_stops text,
  map_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger routes_updated_at before update on public.routes
for each row execute function public.set_updated_at();

create index if not exists routes_user_id_idx on public.routes (user_id);

create table if not exists public.personal_bests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  record_key text not null,
  value double precision,
  unit text,
  achieved_on date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger personal_bests_updated_at before update on public.personal_bests
for each row execute function public.set_updated_at();

create index if not exists personal_bests_user_id_idx on public.personal_bests (user_id);

create table if not exists public.uploaded_files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  bucket text not null,
  storage_path text not null,
  mime_type text,
  title text not null default '',
  file_category text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger uploaded_files_updated_at before update on public.uploaded_files
for each row execute function public.set_updated_at();

create index if not exists uploaded_files_user_id_idx on public.uploaded_files (user_id);

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.races enable row level security;
alter table public.training_plans enable row level security;
alter table public.training_weeks enable row level security;
alter table public.training_sessions enable row level security;
alter table public.workouts enable row level security;
alter table public.gear enable row level security;
alter table public.nutrition_logs enable row level security;
alter table public.favorite_meals enable row level security;
alter table public.research_logs enable row level security;
alter table public.budget_items enable row level security;
alter table public.race_checklist_items enable row level security;
alter table public.daily_checkins enable row level security;
alter table public.injury_logs enable row level security;
alter table public.race_simulations enable row level security;
alter table public.routes enable row level security;
alter table public.personal_bests enable row level security;
alter table public.uploaded_files enable row level security;

create policy "races_own" on public.races for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "training_plans_own" on public.training_plans for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "training_weeks_own" on public.training_weeks for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "training_sessions_own" on public.training_sessions for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "workouts_own" on public.workouts for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "gear_own" on public.gear for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "nutrition_logs_own" on public.nutrition_logs for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "favorite_meals_own" on public.favorite_meals for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "research_logs_own" on public.research_logs for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "budget_items_own" on public.budget_items for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "race_checklist_items_own" on public.race_checklist_items for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "daily_checkins_own" on public.daily_checkins for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "injury_logs_own" on public.injury_logs for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "race_simulations_own" on public.race_simulations for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "routes_own" on public.routes for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "personal_bests_own" on public.personal_bests for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "uploaded_files_own" on public.uploaded_files for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Data API grants (tables created after 0002 do not inherit blanket GRANT ALL)
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on public.races to authenticated;
grant select, insert, update, delete on public.training_plans to authenticated;
grant select, insert, update, delete on public.training_weeks to authenticated;
grant select, insert, update, delete on public.training_sessions to authenticated;
grant select, insert, update, delete on public.workouts to authenticated;
grant select, insert, update, delete on public.gear to authenticated;
grant select, insert, update, delete on public.nutrition_logs to authenticated;
grant select, insert, update, delete on public.favorite_meals to authenticated;
grant select, insert, update, delete on public.research_logs to authenticated;
grant select, insert, update, delete on public.budget_items to authenticated;
grant select, insert, update, delete on public.race_checklist_items to authenticated;
grant select, insert, update, delete on public.daily_checkins to authenticated;
grant select, insert, update, delete on public.injury_logs to authenticated;
grant select, insert, update, delete on public.race_simulations to authenticated;
grant select, insert, update, delete on public.routes to authenticated;
grant select, insert, update, delete on public.personal_bests to authenticated;
grant select, insert, update, delete on public.uploaded_files to authenticated;

grant all on public.races to service_role;
grant all on public.training_plans to service_role;
grant all on public.training_weeks to service_role;
grant all on public.training_sessions to service_role;
grant all on public.workouts to service_role;
grant all on public.gear to service_role;
grant all on public.nutrition_logs to service_role;
grant all on public.favorite_meals to service_role;
grant all on public.research_logs to service_role;
grant all on public.budget_items to service_role;
grant all on public.race_checklist_items to service_role;
grant all on public.daily_checkins to service_role;
grant all on public.injury_logs to service_role;
grant all on public.race_simulations to service_role;
grant all on public.routes to service_role;
grant all on public.personal_bests to service_role;
grant all on public.uploaded_files to service_role;

-- ---------------------------------------------------------------------------
-- Storage: training-files bucket (path prefix = user id)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('training-files', 'training-files', false)
on conflict (id) do nothing;

drop policy if exists "training_files_select" on storage.objects;
drop policy if exists "training_files_insert" on storage.objects;
drop policy if exists "training_files_update" on storage.objects;
drop policy if exists "training_files_delete" on storage.objects;

create policy "training_files_select"
  on storage.objects for select
  using (bucket_id = 'training-files' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);

create policy "training_files_insert"
  on storage.objects for insert
  with check (bucket_id = 'training-files' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);

create policy "training_files_update"
  on storage.objects for update
  using (bucket_id = 'training-files' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);

create policy "training_files_delete"
  on storage.objects for delete
  using (bucket_id = 'training-files' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);

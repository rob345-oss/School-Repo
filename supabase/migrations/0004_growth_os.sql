-- Personal Growth (Growth-OS-style) tables — additive only; does not alter existing school schema.
-- Apply to the same Supabase project your app already uses. RLS matches auth.uid() patterns.

-- Capture inbox item kinds
do $$ begin
  create type public.capture_kind as enum ('note', 'task', 'idea');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.goal_status as enum ('active', 'done', 'paused');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.idea_status as enum ('backlog', 'exploring', 'parked', 'done');
exception when duplicate_object then null; end $$;

-- Habits
create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  cadence text not null default 'daily',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger habits_updated_at before update on public.habits
for each row execute function public.set_updated_at();

create index if not exists habits_user_idx on public.habits (user_id);

create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  habit_id uuid not null references public.habits (id) on delete cascade,
  logged_date date not null default (timezone('utc', now()))::date,
  created_at timestamptz not null default now(),
  unique (habit_id, logged_date)
);

create index if not exists habit_logs_user_idx on public.habit_logs (user_id);
create index if not exists habit_logs_habit_idx on public.habit_logs (habit_id);

-- Journal / growth entries
create table if not exists public.growth_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'Entry',
  body text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger growth_entries_updated_at before update on public.growth_entries
for each row execute function public.set_updated_at();

create index if not exists growth_entries_user_idx on public.growth_entries (user_id);

-- Goals
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  target_date date,
  status public.goal_status not null default 'active',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger goals_updated_at before update on public.goals
for each row execute function public.set_updated_at();

create index if not exists goals_user_idx on public.goals (user_id);

-- Playbooks
create table if not exists public.playbooks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger playbooks_updated_at before update on public.playbooks
for each row execute function public.set_updated_at();

create index if not exists playbooks_user_idx on public.playbooks (user_id);

create table if not exists public.playbook_steps (
  id uuid primary key default gen_random_uuid(),
  playbook_id uuid not null references public.playbooks (id) on delete cascade,
  title text not null,
  body text,
  position int not null default 0,
  done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger playbook_steps_updated_at before update on public.playbook_steps
for each row execute function public.set_updated_at();

create index if not exists playbook_steps_playbook_idx on public.playbook_steps (playbook_id);

-- Capture inbox (distinct from school brain_dump_items)
create table if not exists public.capture_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind public.capture_kind not null default 'note',
  title text not null,
  body text,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger capture_items_updated_at before update on public.capture_items
for each row execute function public.set_updated_at();

create index if not exists capture_items_user_idx on public.capture_items (user_id);

-- Business ideas
create table if not exists public.business_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  problem text,
  solution text,
  notes text,
  status public.idea_status not null default 'backlog',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger business_ideas_updated_at before update on public.business_ideas
for each row execute function public.set_updated_at();

create index if not exists business_ideas_user_idx on public.business_ideas (user_id);

-- Experiments
create table if not exists public.experiments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  hypothesis text not null,
  status text not null default 'planned',
  result text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger experiments_updated_at before update on public.experiments
for each row execute function public.set_updated_at();

create index if not exists experiments_user_idx on public.experiments (user_id);

-- Saved weekly reviews (growth workspace)
create table if not exists public.weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  week_start date not null,
  wins text not null default '',
  struggles text not null default '',
  focus_next text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, week_start)
);

create index if not exists weekly_reviews_user_idx on public.weekly_reviews (user_id);

-- Optional analytics snapshots (insights history)
create table if not exists public.analytics_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  captured_at timestamptz not null default now(),
  payload jsonb not null default '{}'::jsonb
);

create index if not exists analytics_snapshots_user_idx on public.analytics_snapshots (user_id);

-- RLS
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.growth_entries enable row level security;
alter table public.goals enable row level security;
alter table public.playbooks enable row level security;
alter table public.playbook_steps enable row level security;
alter table public.capture_items enable row level security;
alter table public.business_ideas enable row level security;
alter table public.experiments enable row level security;
alter table public.weekly_reviews enable row level security;
alter table public.analytics_snapshots enable row level security;

create policy "habits_own" on public.habits for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "habit_logs_own" on public.habit_logs for all
  using (
    user_id = auth.uid()
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = auth.uid())
  )
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = auth.uid())
  );

create policy "growth_entries_own" on public.growth_entries for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "goals_own" on public.goals for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "playbooks_own" on public.playbooks for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "playbook_steps_own" on public.playbook_steps for all
  using (
    exists (select 1 from public.playbooks p where p.id = playbook_id and p.user_id = auth.uid())
  )
  with check (
    exists (select 1 from public.playbooks p where p.id = playbook_id and p.user_id = auth.uid())
  );

create policy "capture_items_own" on public.capture_items for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "business_ideas_own" on public.business_ideas for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "experiments_own" on public.experiments for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "weekly_reviews_own" on public.weekly_reviews for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "analytics_snapshots_own" on public.analytics_snapshots for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Data API grants (same as 0002 pattern)
grant select, insert, update, delete on public.habits to authenticated;
grant select, insert, update, delete on public.habit_logs to authenticated;
grant select, insert, update, delete on public.growth_entries to authenticated;
grant select, insert, update, delete on public.goals to authenticated;
grant select, insert, update, delete on public.playbooks to authenticated;
grant select, insert, update, delete on public.playbook_steps to authenticated;
grant select, insert, update, delete on public.capture_items to authenticated;
grant select, insert, update, delete on public.business_ideas to authenticated;
grant select, insert, update, delete on public.experiments to authenticated;
grant select, insert, update, delete on public.weekly_reviews to authenticated;
grant select, insert, update, delete on public.analytics_snapshots to authenticated;

grant all on public.habits to service_role;
grant all on public.habit_logs to service_role;
grant all on public.growth_entries to service_role;
grant all on public.goals to service_role;
grant all on public.playbooks to service_role;
grant all on public.playbook_steps to service_role;
grant all on public.capture_items to service_role;
grant all on public.business_ideas to service_role;
grant all on public.experiments to service_role;
grant all on public.weekly_reviews to service_role;
grant all on public.analytics_snapshots to service_role;

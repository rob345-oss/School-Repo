-- Business Build OS (Growth) — schema, RLS

-- —— Enums ——
do $$ begin
  create type public.business_build_stage as enum (
    'idea', 'mvp', 'beta', 'launch', 'growth', 'scale'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.business_task_status as enum (
    'not_started', 'planning', 'in_progress', 'blocked', 'testing', 'shipped'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.business_priority as enum (
    'low', 'medium', 'high', 'critical'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.business_product_task_category as enum (
    'feature', 'module', 'backend_system', 'frontend_page', 'database',
    'auth_security', 'payments', 'ai_automation', 'testing', 'deployment',
    'user_feedback', 'tech_debt'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.business_distribution_channel_kind as enum (
    'landing_page', 'waitlist', 'seo', 'social_content', 'cold_outreach',
    'partnerships', 'paid_ads', 'community', 'referrals', 'email_list',
    'launch_plan', 'customer_interviews', 'sales_pipeline', 'case_studies',
    'testimonials', 'other'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.business_milestone_type as enum (
    'product', 'distribution', 'revenue', 'operations'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.business_milestone_status as enum (
    'not_started', 'in_progress', 'done', 'skipped'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.business_experiment_status as enum (
    'planned', 'running', 'completed', 'abandoned'
  );
exception when duplicate_object then null; end $$;

-- —— business_build_profiles ——
create table if not exists public.business_build_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  business_name text not null default 'My business',
  stage public.business_build_stage not null default 'idea',
  strategic_notes text,
  top_priority text,
  biggest_blocker text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists business_build_profiles_user_id_idx
  on public.business_build_profiles (user_id);

create trigger business_build_profiles_updated_at
  before update on public.business_build_profiles
  for each row execute function public.set_updated_at();

-- —— business_build_tasks ——
create table if not exists public.business_build_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  description text,
  category public.business_product_task_category not null default 'feature',
  status public.business_task_status not null default 'not_started',
  priority public.business_priority not null default 'medium',
  owner text,
  start_date date,
  target_date date,
  completion_percent smallint not null default 0
    check (completion_percent >= 0 and completion_percent <= 100),
  notes text,
  related_links jsonb not null default '[]'::jsonb,
  blocker_notes text,
  kanban_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists business_build_tasks_user_id_idx
  on public.business_build_tasks (user_id);
create index if not exists business_build_tasks_user_status_idx
  on public.business_build_tasks (user_id, status);
create index if not exists business_build_tasks_user_priority_idx
  on public.business_build_tasks (user_id, priority);

create trigger business_build_tasks_updated_at
  before update on public.business_build_tasks
  for each row execute function public.set_updated_at();

-- —— business_distribution_channels ——
create table if not exists public.business_distribution_channels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  channel_kind public.business_distribution_channel_kind not null default 'other',
  channel_label text,
  strategy text,
  status public.business_task_status not null default 'not_started',
  priority public.business_priority not null default 'medium',
  target_audience text,
  experiment_hypothesis text,
  metric_tracked text,
  current_result text,
  next_action text,
  notes text,
  completion_percent smallint not null default 0
    check (completion_percent >= 0 and completion_percent <= 100),
  kanban_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists business_distribution_channels_user_id_idx
  on public.business_distribution_channels (user_id);
create index if not exists business_distribution_channels_user_status_idx
  on public.business_distribution_channels (user_id, status);

create trigger business_distribution_channels_updated_at
  before update on public.business_distribution_channels
  for each row execute function public.set_updated_at();

-- —— business_build_milestones ——
create table if not exists public.business_build_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  milestone_type public.business_milestone_type not null default 'product',
  status public.business_milestone_status not null default 'not_started',
  due_date date,
  completion_percent smallint not null default 0
    check (completion_percent >= 0 and completion_percent <= 100),
  success_criteria text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists business_build_milestones_user_id_idx
  on public.business_build_milestones (user_id);
create index if not exists business_build_milestones_user_due_idx
  on public.business_build_milestones (user_id, due_date);

create trigger business_build_milestones_updated_at
  before update on public.business_build_milestones
  for each row execute function public.set_updated_at();

-- —— business_weekly_priorities ——
create table if not exists public.business_weekly_priorities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  week_start date not null,
  priority_1 text,
  priority_2 text,
  priority_3 text,
  key_decision text,
  key_metric text,
  key_risk text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, week_start)
);

create index if not exists business_weekly_priorities_user_week_idx
  on public.business_weekly_priorities (user_id, week_start desc);

create trigger business_weekly_priorities_updated_at
  before update on public.business_weekly_priorities
  for each row execute function public.set_updated_at();

-- —— business_metrics ——
create table if not exists public.business_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  metric_key text not null,
  value_numeric numeric(19, 4),
  value_text text,
  recorded_on date not null default ((now() at time zone 'utc')::date),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists business_metrics_user_key_recorded_idx
  on public.business_metrics (user_id, metric_key, recorded_on desc);

create trigger business_metrics_updated_at
  before update on public.business_metrics
  for each row execute function public.set_updated_at();

-- —— business_experiments ——
create table if not exists public.business_experiments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  hypothesis text,
  status public.business_experiment_status not null default 'planned',
  metric_tracked text,
  current_result text,
  next_action text,
  notes text,
  distribution_channel_id uuid references public.business_distribution_channels (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists business_experiments_user_id_idx
  on public.business_experiments (user_id);
create index if not exists business_experiments_channel_idx
  on public.business_experiments (distribution_channel_id);

create trigger business_experiments_updated_at
  before update on public.business_experiments
  for each row execute function public.set_updated_at();

-- —— business_blockers ——
create table if not exists public.business_blockers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  description text,
  is_resolved boolean not null default false,
  resolved_at timestamptz,
  product_task_id uuid references public.business_build_tasks (id) on delete set null,
  distribution_channel_id uuid references public.business_distribution_channels (id) on delete set null,
  milestone_id uuid references public.business_build_milestones (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists business_blockers_user_id_idx
  on public.business_blockers (user_id);
create index if not exists business_blockers_user_resolved_idx
  on public.business_blockers (user_id, is_resolved);

create trigger business_blockers_updated_at
  before update on public.business_blockers
  for each row execute function public.set_updated_at();

-- —— RLS ——
alter table public.business_build_profiles enable row level security;
alter table public.business_build_tasks enable row level security;
alter table public.business_distribution_channels enable row level security;
alter table public.business_build_milestones enable row level security;
alter table public.business_weekly_priorities enable row level security;
alter table public.business_metrics enable row level security;
alter table public.business_experiments enable row level security;
alter table public.business_blockers enable row level security;

-- business_build_profiles
create policy bb_profiles_select on public.business_build_profiles for select using (auth.uid() = user_id);
create policy bb_profiles_ins on public.business_build_profiles for insert with check (auth.uid() = user_id);
create policy bb_profiles_upd on public.business_build_profiles for update using (auth.uid() = user_id);
create policy bb_profiles_del on public.business_build_profiles for delete using (auth.uid() = user_id);

-- business_build_tasks
create policy bb_tasks_select on public.business_build_tasks for select using (auth.uid() = user_id);
create policy bb_tasks_ins on public.business_build_tasks for insert with check (auth.uid() = user_id);
create policy bb_tasks_upd on public.business_build_tasks for update using (auth.uid() = user_id);
create policy bb_tasks_del on public.business_build_tasks for delete using (auth.uid() = user_id);

-- business_distribution_channels
create policy bb_dist_select on public.business_distribution_channels for select using (auth.uid() = user_id);
create policy bb_dist_ins on public.business_distribution_channels for insert with check (auth.uid() = user_id);
create policy bb_dist_upd on public.business_distribution_channels for update using (auth.uid() = user_id);
create policy bb_dist_del on public.business_distribution_channels for delete using (auth.uid() = user_id);

-- business_build_milestones
create policy bb_ms_select on public.business_build_milestones for select using (auth.uid() = user_id);
create policy bb_ms_ins on public.business_build_milestones for insert with check (auth.uid() = user_id);
create policy bb_ms_upd on public.business_build_milestones for update using (auth.uid() = user_id);
create policy bb_ms_del on public.business_build_milestones for delete using (auth.uid() = user_id);

-- business_weekly_priorities
create policy bb_week_select on public.business_weekly_priorities for select using (auth.uid() = user_id);
create policy bb_week_ins on public.business_weekly_priorities for insert with check (auth.uid() = user_id);
create policy bb_week_upd on public.business_weekly_priorities for update using (auth.uid() = user_id);
create policy bb_week_del on public.business_weekly_priorities for delete using (auth.uid() = user_id);

-- business_metrics
create policy bb_met_select on public.business_metrics for select using (auth.uid() = user_id);
create policy bb_met_ins on public.business_metrics for insert with check (auth.uid() = user_id);
create policy bb_met_upd on public.business_metrics for update using (auth.uid() = user_id);
create policy bb_met_del on public.business_metrics for delete using (auth.uid() = user_id);

-- business_experiments
create policy bb_exp_select on public.business_experiments for select using (auth.uid() = user_id);
create policy bb_exp_ins on public.business_experiments for insert with check (auth.uid() = user_id);
create policy bb_exp_upd on public.business_experiments for update using (auth.uid() = user_id);
create policy bb_exp_del on public.business_experiments for delete using (auth.uid() = user_id);

-- business_blockers
create policy bb_blk_select on public.business_blockers for select using (auth.uid() = user_id);
create policy bb_blk_ins on public.business_blockers for insert with check (auth.uid() = user_id);
create policy bb_blk_upd on public.business_blockers for update using (auth.uid() = user_id);
create policy bb_blk_del on public.business_blockers for delete using (auth.uid() = user_id);

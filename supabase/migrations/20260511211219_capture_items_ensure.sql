-- Ensure public.capture_items exists (fixes PGRST205 when growth_os / 0004 was never applied on remote).
-- Safe if 0004 already ran: IF NOT EXISTS + DROP POLICY/TRIGGER IF EXISTS.

do $$ begin
  create type public.capture_kind as enum ('note', 'task', 'idea');
exception when duplicate_object then null;
end $$;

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

drop trigger if exists capture_items_updated_at on public.capture_items;
create trigger capture_items_updated_at
before update on public.capture_items
for each row execute function public.set_updated_at();

create index if not exists capture_items_user_idx on public.capture_items (user_id);

alter table public.capture_items enable row level security;

drop policy if exists "capture_items_own" on public.capture_items;
create policy "capture_items_own" on public.capture_items for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update, delete on public.capture_items to authenticated;
grant all on public.capture_items to service_role;

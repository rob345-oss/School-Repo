-- Growth OS: personal todos (separate from school `tasks`).

create table if not exists public.growth_todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  done boolean not null default false,
  position int not null default 0,
  due_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists growth_todos_updated_at on public.growth_todos;
create trigger growth_todos_updated_at before update on public.growth_todos
for each row execute function public.set_updated_at();

create index if not exists growth_todos_user_idx on public.growth_todos (user_id);
create index if not exists growth_todos_user_done_idx on public.growth_todos (user_id, done);

alter table public.growth_todos enable row level security;

drop policy if exists "growth_todos_own" on public.growth_todos;
create policy "growth_todos_own" on public.growth_todos for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update, delete on public.growth_todos to authenticated;
grant all on public.growth_todos to service_role;

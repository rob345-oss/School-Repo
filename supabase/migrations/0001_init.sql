-- School Repo — initial schema, RLS, indexes, FTS, storage policies
-- Run in Supabase SQL Editor or via supabase db push

-- Extensions
create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type public.task_status as enum ('not_started', 'in_progress', 'waiting', 'done');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.task_priority as enum ('low', 'medium', 'high', 'urgent');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.calendar_event_type as enum ('assignment', 'exam', 'deadline', 'study', 'reminder');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.research_bucket as enum ('useful', 'maybe', 'not_useful');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.timeline_mode as enum ('history', 'study');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.book_status as enum ('not_started', 'reading', 'finished');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.flashcard_confidence as enum ('again', 'hard', 'good', 'easy');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.template_kind as enum ('lecture', 'book', 'essay', 'lab', 'project', 'exam_review');
exception when duplicate_object then null; end $$;

-- Updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  theme text default 'system' check (theme in ('light', 'dark', 'system')),
  settings jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)));
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Classes
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  teacher text,
  room text,
  color text default '#6366f1',
  semester text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger classes_updated_at before update on public.classes
for each row execute function public.set_updated_at();

create index if not exists classes_user_id_idx on public.classes (user_id);

-- Tags
create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists tags_user_lower_name_idx
  on public.tags (user_id, lower(name));

create trigger tags_updated_at before update on public.tags
for each row execute function public.set_updated_at();

create index if not exists tags_user_id_idx on public.tags (user_id);

-- Polymorphic tag links
create table if not exists public.taggables (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete cascade,
  entity_type text not null,
  entity_id uuid not null,
  created_at timestamptz not null default now(),
  unique (tag_id, entity_type, entity_id)
);

create index if not exists taggables_entity_idx on public.taggables (user_id, entity_type, entity_id);
create index if not exists taggables_tag_idx on public.taggables (tag_id);

-- Notes
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  title text not null default 'Untitled',
  content jsonb default '{"type":"doc","content":[]}'::jsonb,
  plain_text text default '',
  template text,
  pinned boolean not null default false,
  favorite boolean not null default false,
  topic text,
  unit text,
  note_date date,
  fts tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(plain_text, '')), 'B')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger notes_updated_at before update on public.notes
for each row execute function public.set_updated_at();

create index if not exists notes_user_id_idx on public.notes (user_id);
create index if not exists notes_class_id_idx on public.notes (class_id);
create index if not exists notes_fts_idx on public.notes using gin (fts);

-- Tasks
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  parent_task_id uuid references public.tasks (id) on delete cascade,
  title text not null,
  description text,
  due_date timestamptz,
  priority public.task_priority not null default 'medium',
  status public.task_status not null default 'not_started',
  position int not null default 0,
  fts tsvector generated always as (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, ''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger tasks_updated_at before update on public.tasks
for each row execute function public.set_updated_at();

create index if not exists tasks_user_id_idx on public.tasks (user_id);
create index if not exists tasks_class_id_idx on public.tasks (class_id);
create index if not exists tasks_parent_idx on public.tasks (parent_task_id);
create index if not exists tasks_due_idx on public.tasks (due_date);
create index if not exists tasks_status_idx on public.tasks (status);
create index if not exists tasks_fts_idx on public.tasks using gin (fts);

-- Calendar events
create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  title text not null,
  description text,
  start_at timestamptz not null,
  end_at timestamptz not null,
  all_day boolean not null default false,
  type public.calendar_event_type not null default 'assignment',
  rrule text,
  color text,
  linked_task_id uuid references public.tasks (id) on delete set null,
  linked_note_id uuid references public.notes (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger calendar_events_updated_at before update on public.calendar_events
for each row execute function public.set_updated_at();

create index if not exists calendar_events_user_idx on public.calendar_events (user_id);
create index if not exists calendar_events_start_idx on public.calendar_events (start_at);
create index if not exists calendar_events_class_idx on public.calendar_events (class_id);

-- Flashcard decks
create table if not exists public.flashcard_decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  name text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger flashcard_decks_updated_at before update on public.flashcard_decks
for each row execute function public.set_updated_at();

create index if not exists flashcard_decks_user_idx on public.flashcard_decks (user_id);

-- Flashcards
create table if not exists public.flashcards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  deck_id uuid not null references public.flashcard_decks (id) on delete cascade,
  front text not null,
  back text not null,
  hint text,
  starred boolean not null default false,
  ease numeric not null default 2.5,
  interval_days int not null default 0,
  due_at timestamptz,
  last_reviewed_at timestamptz,
  confidence public.flashcard_confidence,
  fts tsvector generated always as (
    to_tsvector('english', coalesce(front, '') || ' ' || coalesce(back, ''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger flashcards_updated_at before update on public.flashcards
for each row execute function public.set_updated_at();

create index if not exists flashcards_deck_idx on public.flashcards (deck_id);
create index if not exists flashcards_due_idx on public.flashcards (due_at);
create index if not exists flashcards_fts_idx on public.flashcards using gin (fts);

-- Files (metadata; blobs in storage bucket school-files)
create table if not exists public.files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  name text not null,
  mime text,
  size bigint,
  path text not null,
  folder text default '/',
  tags text[] default '{}',
  fts tsvector generated always as (to_tsvector('english', coalesce(name, '') || ' ' || coalesce(folder, ''))) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger files_updated_at before update on public.files
for each row execute function public.set_updated_at();

create index if not exists files_user_idx on public.files (user_id);
create index if not exists files_class_idx on public.files (class_id);
create index if not exists files_fts_idx on public.files using gin (fts);

-- Entity links (files <-> notes, tasks, study_guides, research)
create table if not exists public.entity_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  file_id uuid not null references public.files (id) on delete cascade,
  entity_type text not null,
  entity_id uuid not null,
  created_at timestamptz not null default now(),
  unique (file_id, entity_type, entity_id)
);

create index if not exists entity_links_lookup on public.entity_links (entity_type, entity_id);

-- Books
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  title text not null,
  author text,
  pages_total int,
  pages_read int default 0,
  pages_assigned text,
  due_date date,
  notes text,
  status public.book_status not null default 'not_started',
  quotes jsonb default '[]'::jsonb,
  linked_note_id uuid references public.notes (id) on delete set null,
  linked_task_id uuid references public.tasks (id) on delete set null,
  fts tsvector generated always as (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(author, '') || ' ' || coalesce(notes, ''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger books_updated_at before update on public.books
for each row execute function public.set_updated_at();

create index if not exists books_user_idx on public.books (user_id);
create index if not exists books_fts_idx on public.books using gin (fts);

-- Research
create table if not exists public.research_projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  title text not null,
  description text,
  questions jsonb default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger research_projects_updated_at before update on public.research_projects
for each row execute function public.set_updated_at();

create index if not exists research_projects_user_idx on public.research_projects (user_id);

create table if not exists public.research_sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  project_id uuid not null references public.research_projects (id) on delete cascade,
  title text,
  author text,
  url text,
  published_on date,
  notes text,
  citation_mla text,
  credibility int check (credibility between 1 and 5),
  bucket public.research_bucket not null default 'maybe',
  file_id uuid references public.files (id) on delete set null,
  fts tsvector generated always as (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(author, '') || ' ' || coalesce(notes, ''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger research_sources_updated_at before update on public.research_sources
for each row execute function public.set_updated_at();

create index if not exists research_sources_project_idx on public.research_sources (project_id);
create index if not exists research_sources_fts_idx on public.research_sources using gin (fts);

-- Timelines
create table if not exists public.timelines (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  title text not null,
  description text,
  mode public.timeline_mode not null default 'history',
  exam_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger timelines_updated_at before update on public.timelines
for each row execute function public.set_updated_at();

create table if not exists public.timeline_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  timeline_id uuid not null references public.timelines (id) on delete cascade,
  item_date date not null,
  title text not null,
  description text,
  category text,
  source text,
  sort_order int default 0,
  fts tsvector generated always as (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(description, ''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger timeline_items_updated_at before update on public.timeline_items
for each row execute function public.set_updated_at();

create index if not exists timeline_items_timeline_idx on public.timeline_items (timeline_id);
create index if not exists timeline_items_fts_idx on public.timeline_items using gin (fts);

-- Saved links
create table if not exists public.saved_links (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  url text not null,
  title text,
  description text,
  favicon text,
  tags text[] default '{}',
  fts tsvector generated always as (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(url, '') || ' ' || coalesce(description, ''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger saved_links_updated_at before update on public.saved_links
for each row execute function public.set_updated_at();

create index if not exists saved_links_user_idx on public.saved_links (user_id);
create index if not exists saved_links_fts_idx on public.saved_links using gin (fts);

-- Study guides
create table if not exists public.study_guides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  class_id uuid references public.classes (id) on delete set null,
  exam_date date,
  title text not null,
  content jsonb not null default '{}'::jsonb,
  fts tsvector generated always as (
    to_tsvector('english', coalesce(title, '') || ' ' || coalesce(content::text, ''))
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger study_guides_updated_at before update on public.study_guides
for each row execute function public.set_updated_at();

create index if not exists study_guides_user_idx on public.study_guides (user_id);
create index if not exists study_guides_fts_idx on public.study_guides using gin (fts);

-- Focus sessions
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  task_id uuid references public.tasks (id) on delete set null,
  note_id uuid references public.notes (id) on delete set null,
  label text,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_min int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger focus_sessions_updated_at before update on public.focus_sessions
for each row execute function public.set_updated_at();

create index if not exists focus_sessions_user_idx on public.focus_sessions (user_id);

-- Word searches
create table if not exists public.word_searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  words text[] not null,
  grid jsonb,
  include_answer_key boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger word_searches_updated_at before update on public.word_searches
for each row execute function public.set_updated_at();

-- Brain dump
create table if not exists public.brain_dump_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  body text not null,
  processed boolean not null default false,
  converted_entity_type text,
  converted_entity_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger brain_dump_items_updated_at before update on public.brain_dump_items
for each row execute function public.set_updated_at();

create index if not exists brain_dump_user_idx on public.brain_dump_items (user_id);

-- Note templates
create table if not exists public.templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind public.template_kind not null,
  name text not null,
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger templates_updated_at before update on public.templates
for each row execute function public.set_updated_at();

create index if not exists templates_user_idx on public.templates (user_id);

-- Study guide source refs (which notes/files were used)
create table if not exists public.study_guide_sources (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  study_guide_id uuid not null references public.study_guides (id) on delete cascade,
  source_type text not null,
  source_id uuid not null,
  created_at timestamptz not null default now(),
  unique (study_guide_id, source_type, source_id)
);

-- RLS
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.tags enable row level security;
alter table public.taggables enable row level security;
alter table public.notes enable row level security;
alter table public.tasks enable row level security;
alter table public.calendar_events enable row level security;
alter table public.flashcard_decks enable row level security;
alter table public.flashcards enable row level security;
alter table public.files enable row level security;
alter table public.entity_links enable row level security;
alter table public.books enable row level security;
alter table public.research_projects enable row level security;
alter table public.research_sources enable row level security;
alter table public.timelines enable row level security;
alter table public.timeline_items enable row level security;
alter table public.saved_links enable row level security;
alter table public.study_guides enable row level security;
alter table public.focus_sessions enable row level security;
alter table public.word_searches enable row level security;
alter table public.brain_dump_items enable row level security;
alter table public.templates enable row level security;
alter table public.study_guide_sources enable row level security;

-- Policies: user_id = auth.uid()
create policy "profiles_own" on public.profiles for all using (id = auth.uid()) with check (id = auth.uid());

create policy "classes_own" on public.classes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "tags_own" on public.tags for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "taggables_own" on public.taggables for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "notes_own" on public.notes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "tasks_own" on public.tasks for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "calendar_events_own" on public.calendar_events for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "flashcard_decks_own" on public.flashcard_decks for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "flashcards_own" on public.flashcards for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "files_own" on public.files for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "entity_links_own" on public.entity_links for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "books_own" on public.books for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "research_projects_own" on public.research_projects for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "research_sources_own" on public.research_sources for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "timelines_own" on public.timelines for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "timeline_items_own" on public.timeline_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "saved_links_own" on public.saved_links for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "study_guides_own" on public.study_guides for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "focus_sessions_own" on public.focus_sessions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "word_searches_own" on public.word_searches for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "brain_dump_own" on public.brain_dump_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "templates_own" on public.templates for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "study_guide_sources_own" on public.study_guide_sources for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Storage buckets (run in Dashboard or via SQL)
insert into storage.buckets (id, name, public)
values ('school-files', 'school-files', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', false)
on conflict (id) do nothing;

-- Storage RLS: objects path starts with user id
create policy "school_files_select"
  on storage.objects for select
  using (bucket_id = 'school-files' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);

create policy "school_files_insert"
  on storage.objects for insert
  with check (bucket_id = 'school-files' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);

create policy "school_files_update"
  on storage.objects for update
  using (bucket_id = 'school-files' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);

create policy "school_files_delete"
  on storage.objects for delete
  using (bucket_id = 'school-files' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars_select"
  on storage.objects for select
  using (bucket_id = 'avatars' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars_insert"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars_update"
  on storage.objects for update
  using (bucket_id = 'avatars' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars_delete"
  on storage.objects for delete
  using (bucket_id = 'avatars' and auth.uid() is not null and (storage.foldername(name))[1] = auth.uid()::text);

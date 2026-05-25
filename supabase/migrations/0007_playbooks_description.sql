-- Align remote playbooks with app (PGRST204: missing description column).
alter table public.playbooks add column if not exists description text;

-- Align remote playbook_steps with app (avoids PGRST204 on insert/select if columns drifted).
alter table public.playbook_steps add column if not exists body text;
alter table public.playbook_steps add column if not exists done boolean not null default false;
alter table public.playbook_steps add column if not exists position int not null default 0;

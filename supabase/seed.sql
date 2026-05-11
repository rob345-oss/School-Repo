-- Seed demo data for School Repo
-- In Supabase SQL Editor: replace PASTE_YOUR_USER_UUID_HERE with your auth.users id (one place below).

with me as (
  select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid
)
insert into public.classes (user_id, name, teacher, room, color, semester, notes)
select uid, 'AP Biology', 'Ms. Chen', 'Lab 2', '#22c55e', 'Fall 2026', 'Bring goggles' from me;

with me as (
  select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid
)
insert into public.classes (user_id, name, teacher, room, color, semester)
select uid, 'Honors English', 'Mr. Diaz', '204', '#6366f1', 'Fall 2026' from me;

with me as (
  select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid
)
insert into public.classes (user_id, name, teacher, room, color, semester)
select uid, 'World History', 'Dr. Patel', '112', '#f97316', 'Fall 2026' from me;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid)
insert into public.tags (user_id, name, color)
select me.uid, v.name, v.color from me
cross join (values ('exam','#ef4444'), ('homework','#3b82f6'), ('review','#a855f7')) as v(name, color);

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid),
bio as (select id from public.classes c, me where c.user_id = me.uid and c.name = 'AP Biology' limit 1),
eng as (select id from public.classes c, me where c.user_id = me.uid and c.name = 'Honors English' limit 1)
insert into public.notes (user_id, class_id, title, plain_text, template, pinned, favorite, topic, unit, note_date, content)
select me.uid, bio.id, 'Cell Structure', 'Organelles overview for quiz.', 'lecture', true, false, 'Cells', 'Unit 2', current_date,
  '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Organelles overview for quiz."}]}]}'::jsonb from me, bio
union all
select me.uid, eng.id, 'Hamlet Act I', 'Themes and motifs.', 'book', false, true, 'Hamlet', 'Unit 1', current_date - 1,
  '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Themes and motifs."}]}]}'::jsonb from me, eng;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid),
bio as (select id from public.classes c, me where c.user_id = me.uid and c.name = 'AP Biology' limit 1),
eng as (select id from public.classes c, me where c.user_id = me.uid and c.name = 'Honors English' limit 1)
insert into public.tasks (user_id, class_id, title, description, due_date, priority, status, position)
select me.uid, bio.id, 'Lab report draft', 'Mitosis lab', now() + interval '2 days', 'high', 'in_progress', 1 from me, bio
union all
select me.uid, eng.id, 'Essay outline', 'Compare two themes', now() + interval '5 days', 'medium', 'not_started', 2 from me, eng
union all
select me.uid, null, 'Scholarship application', null, now() - interval '1 day', 'urgent', 'waiting', 3 from me;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid),
bio as (select id from public.classes c, me where c.user_id = me.uid and c.name = 'AP Biology' limit 1)
insert into public.calendar_events (user_id, class_id, title, start_at, end_at, type, color)
select me.uid, bio.id, 'Bio Quiz — Cells', date_trunc('day', now()) + interval '10 hours', date_trunc('day', now()) + interval '11 hours', 'exam', '#22c55e' from me, bio;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid)
insert into public.calendar_events (user_id, title, start_at, end_at, type, color, rrule)
select me.uid, 'Weekly review', date_trunc('week', now()) + interval '6 days 18 hours', date_trunc('week', now()) + interval '6 days 19 hours', 'reminder', '#64748b', 'FREQ=WEEKLY;BYDAY=SU' from me;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid),
bio as (select id from public.classes c, me where c.user_id = me.uid and c.name = 'AP Biology' limit 1),
d as (
  insert into public.flashcard_decks (user_id, class_id, name, description)
  select me.uid, bio.id, 'Bio — Cells', 'Key terms' from me, bio
  returning id
)
insert into public.flashcards (user_id, deck_id, front, back, due_at, ease, interval_days)
select me.uid, d.id, 'Mitochondria', 'Powerhouse of the cell', now(), 2.5, 1 from me, d
union all
select me.uid, d.id, 'Nucleus', 'Contains DNA', now(), 2.5, 1 from me, d;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid),
eng as (select id from public.classes c, me where c.user_id = me.uid and c.name = 'Honors English' limit 1),
hist as (select id from public.classes c, me where c.user_id = me.uid and c.name = 'World History' limit 1)
insert into public.books (user_id, class_id, title, author, pages_total, pages_read, status, due_date)
select me.uid, eng.id, 'Hamlet', 'Shakespeare', 400, 120, 'reading', current_date + 14 from me, eng
union all
select me.uid, hist.id, 'Ways of the World', 'Strayer', 600, 0, 'not_started', null from me, hist;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid),
hist as (select id from public.classes c, me where c.user_id = me.uid and c.name = 'World History' limit 1),
rp as (
  insert into public.research_projects (user_id, class_id, title, description, questions)
  select me.uid, hist.id, 'Industrial Revolution Paper', 'Cause and effect', '["What were the main catalysts?"]'::jsonb from me, hist
  returning id
)
insert into public.research_sources (user_id, project_id, title, author, url, bucket, credibility, citation_mla)
select me.uid, rp.id, 'Steam Power', 'J. Smith', 'https://example.com/steam', 'useful', 4, 'Smith, John. "Steam Power." Example.com.' from me, rp
union all
select me.uid, rp.id, 'Factory Conditions', null, 'https://example.com/factories', 'maybe', 3, null from me, rp;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid),
hist as (select id from public.classes c, me where c.user_id = me.uid and c.name = 'World History' limit 1),
tl as (
  insert into public.timelines (user_id, class_id, title, mode)
  select me.uid, hist.id, 'Unit 3 — Industrial Revolution', 'history' from me, hist
  returning id
)
insert into public.timeline_items (user_id, timeline_id, item_date, title, description, category, source)
select me.uid, tl.id, '1760-01-01'::date, 'Steam engines spread', 'Early adoption in textiles', 'Technology', 'Textbook Ch.5' from me, tl;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid)
insert into public.saved_links (user_id, url, title, description)
select me.uid, 'https://khanacademy.org', 'Khan Academy', 'Review videos' from me;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid),
bio as (select id from public.classes c, me where c.user_id = me.uid and c.name = 'AP Biology' limit 1)
insert into public.study_guides (user_id, class_id, exam_date, title, content)
select me.uid, bio.id, current_date + 7, 'Cells — Midterm Review',
  '{"keyTerms":[],"mainIdeas":[],"dates":[],"questions":[],"problems":[],"summary":""}'::jsonb from me, bio;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid)
insert into public.word_searches (user_id, title, words, include_answer_key)
select me.uid, 'Bio vocab sample', array['mitosis','meiosis','nucleus'], true from me;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid)
insert into public.templates (user_id, kind, name, content)
select me.uid, 'lecture', 'Lecture notes',
  '{"type":"doc","content":[{"type":"heading","attrs":{"level":2},"content":[{"type":"text","text":"Main ideas"}]},{"type":"paragraph"}]}'::jsonb from me;

with me as (select 'PASTE_YOUR_USER_UUID_HERE'::uuid as uid)
insert into public.brain_dump_items (user_id, body)
select me.uid, 'Remember to ask about extra credit on the lab' from me;

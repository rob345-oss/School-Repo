# School Repo

Your personal academic command center — classes, notes, calendar, tasks, flashcards, study guides, research, books, timelines, word searches, files, and smart tools all in one Next.js + Supabase app.

## Stack

- **Next.js 15** (App Router, RSC, server actions) + React 19 + TypeScript
- **Tailwind CSS v4** + **shadcn/ui** (Radix + Base UI primitives)
- **Supabase** (Postgres + Auth + Storage) with Row Level Security on every table
- **Tiptap** rich text, **dnd-kit** kanban, **rrule** recurring events, **jsPDF** exports
- Optional **OpenAI** integration for study-guide question suggestions

## Setup

1. Install deps:
   ```bash
   npm install
   ```
2. Create a Supabase project (or use an existing one). Copy `.env.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server only)
   - `OPENAI_API_KEY` (optional — enables AI study-guide review questions)
3. Apply the schema. In the Supabase SQL editor, paste and run [`supabase/migrations/0001_init.sql`](./supabase/migrations/0001_init.sql). This creates all tables, enums, RLS policies, indexes, FTS triggers, and storage buckets (`school-files`, `avatars`).
4. (Optional) Sign up via the app, then load demo data: open [`supabase/seed.sql`](./supabase/seed.sql), replace `PASTE_YOUR_USER_UUID_HERE` with your `auth.users.id` (from Authentication → Users), and run it in the SQL editor.
5. Start the dev server:
   ```bash
   npm run dev
   ```

## Pages

| Route | Description |
| --- | --- |
| `/dashboard` | Today, upcoming deadlines, what to study next, weekly stats |
| `/calendar` | Month grid with color-coded events, recurrence (RRULE) expansion |
| `/classes`, `/classes/[id]` | Per-class hub for notes/tasks/study guides/flashcards/files/books/calendar |
| `/notes`, `/notes/[id]`, `/notes/new` | Tiptap rich text, templates, pin/favorite, PDF + Markdown export |
| `/tasks` | Kanban + list + daily views, subtasks, priority score, breakdown tool |
| `/flashcards`, `/flashcards/[deckId]`, `/flashcards/[deckId]/study` | Decks, SM-2 SRS, Flip / MC / Written modes |
| `/books` | Reading tracker with progress, status filter, due dates |
| `/research`, `/research/[projectId]` | Source manager with Useful/Maybe/Not Useful buckets, MLA citation builder, copy bibliography |
| `/timelines`, `/timelines/[id]` | History or study (exam-prep) timelines, vertical layout |
| `/word-search` | 8-direction generator, save to DB, PDF export with optional answer key |
| `/files` | Supabase Storage upload, folders, in-app preview |
| `/study-guides`, `/study-guides/[id]` | Structured key-terms / ideas / dates / questions / problems / summary, AI question suggestions, PDF export |
| `/saved-links` | Auto-favicon, class assignment |
| `/brain-dump` | Rapid capture, convert items to tasks |
| `/focus` | Pomodoro timer, link sessions to a task, history |
| `/weekly-review` | Last-7-days completed, overdue, upcoming, focus minutes, notes added |
| `/search` | Cross-entity keyword search |
| `/settings` | Theme, sign out |

## Database tables

`profiles`, `classes`, `tags`, `taggables`, `notes`, `tasks`, `calendar_events`, `flashcard_decks`, `flashcards`, `books`, `research_projects`, `research_sources`, `timelines`, `timeline_items`, `files`, `entity_links`, `saved_links`, `study_guides`, `study_guide_sources`, `focus_sessions`, `word_searches`, `brain_dump_items`, `templates`. All carry `user_id` and have RLS policies that scope reads/writes to the authenticated user.

Storage buckets: `school-files` and `avatars`, both private with RLS that requires the first path segment to equal the user's UUID.

## Scripts

```bash
npm run dev      # Dev server (Turbopack)
npm run build    # Production build (typecheck + bundle)
npm run lint     # ESLint
npm run start    # Run the production build
```

## Notes

- Dark mode is system-default; toggle from the topbar or Settings.
- The Quick-Add FAB (bottom-right on mobile) creates notes/tasks/events/books/links/decks fast.
- The command palette (⌘K / Ctrl+K) jumps between sections.
- AI features are opt-in via `OPENAI_API_KEY` and gracefully no-op when the key is missing.

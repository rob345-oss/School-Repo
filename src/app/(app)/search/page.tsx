import Link from "next/link";

import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { EmptyState } from "@/components/app/empty-state";

export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const { supabase } = await requireUser();

  let notes: { id: string; title: string }[] = [];
  let tasks: { id: string; title: string }[] = [];
  let cards: { id: string; front: string; deck_id: string }[] = [];
  let books: { id: string; title: string }[] = [];
  let links: { id: string; title: string | null; url: string }[] = [];
  let timelineItems: { id: string; title: string; timeline_id: string }[] = [];
  let studyGuides: { id: string; title: string }[] = [];

  if (q) {
    const like = `%${q}%`;
    const [n, t, c, b, l, ti, s] = await Promise.all([
      supabase.from("notes").select("id, title").or(`title.ilike.${like},plain_text.ilike.${like}`).limit(20),
      supabase.from("tasks").select("id, title").ilike("title", like).limit(20),
      supabase.from("flashcards").select("id, front, deck_id").or(`front.ilike.${like},back.ilike.${like}`).limit(20),
      supabase.from("books").select("id, title").or(`title.ilike.${like},author.ilike.${like}`).limit(20),
      supabase.from("saved_links").select("id, title, url").or(`title.ilike.${like},url.ilike.${like}`).limit(20),
      supabase.from("timeline_items").select("id, title, timeline_id").ilike("title", like).limit(20),
      supabase.from("study_guides").select("id, title").ilike("title", like).limit(20),
    ]);
    notes = n.data ?? [];
    tasks = t.data ?? [];
    cards = c.data ?? [];
    books = b.data ?? [];
    links = l.data ?? [];
    timelineItems = ti.data ?? [];
    studyGuides = s.data ?? [];
  }

  return (
    <div>
      <PageHeader title="Search" description="Across notes, tasks, cards, books, links, timelines, and study guides." />
      <form>
        <Input
          name="q"
          defaultValue={q}
          placeholder="Type a keyword and press Enter…"
          className="h-12 text-base"
        />
      </form>

      {!q ? (
        <div className="mt-8">
          <EmptyState
            icon={Search}
            title="Search everything"
            description="Find anything in your school repo — notes, tasks, study guides, cards, and more."
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Group title={`Notes (${notes.length})`} items={notes.map((n) => ({ href: `/notes/${n.id}`, title: n.title }))} />
          <Group title={`Tasks (${tasks.length})`} items={tasks.map((t) => ({ href: `/tasks#${t.id}`, title: t.title }))} />
          <Group title={`Flashcards (${cards.length})`} items={cards.map((c) => ({ href: `/flashcards/${c.deck_id}`, title: c.front }))} />
          <Group title={`Books (${books.length})`} items={books.map((b) => ({ href: `/books`, title: b.title }))} />
          <Group title={`Saved links (${links.length})`} items={links.map((l) => ({ href: l.url, title: l.title || l.url, external: true }))} />
          <Group title={`Timeline items (${timelineItems.length})`} items={timelineItems.map((ti) => ({ href: `/timelines/${ti.timeline_id}`, title: ti.title }))} />
          <Group title={`Study guides (${studyGuides.length})`} items={studyGuides.map((s) => ({ href: `/study-guides/${s.id}`, title: s.title }))} />
        </div>
      )}
    </div>
  );
}

function Group({
  title,
  items,
}: {
  title: string;
  items: { href: string; title: string; external?: boolean }[];
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-1 text-sm">
        {items.length === 0 ? (
          <p className="text-xs text-muted-foreground">No results.</p>
        ) : (
          items.map((it, i) =>
            it.external ? (
              <a
                key={i}
                href={it.href}
                target="_blank"
                rel="noreferrer"
                className="block rounded p-2 hover:bg-muted/60"
              >
                {it.title}
              </a>
            ) : (
              <Link
                key={i}
                href={it.href}
                className="block rounded p-2 hover:bg-muted/60"
              >
                {it.title}
              </Link>
            )
          )
        )}
      </CardContent>
    </Card>
  );
}

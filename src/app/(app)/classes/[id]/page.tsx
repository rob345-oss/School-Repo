import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { ArrowLeft } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ClassDot } from "@/components/app/colored-badge";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ClassDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireUser();

  const { data: cls } = await supabase
    .from("classes")
    .select("id, name, teacher, room, color, semester, notes")
    .eq("id", id)
    .maybeSingle();
  if (!cls) notFound();

  const [
    { data: notes },
    { data: tasks },
    { data: events },
    { data: studyGuides },
    { data: decks },
    { data: files },
    { data: books },
  ] = await Promise.all([
    supabase.from("notes").select("id, title, updated_at, pinned").eq("class_id", id).order("updated_at", { ascending: false }),
    supabase.from("tasks").select("id, title, status, due_date, priority").eq("class_id", id).order("due_date", { ascending: true, nullsFirst: false }),
    supabase.from("calendar_events").select("id, title, start_at, type").eq("class_id", id).order("start_at"),
    supabase.from("study_guides").select("id, title, exam_date").eq("class_id", id).order("exam_date", { ascending: true, nullsFirst: false }),
    supabase.from("flashcard_decks").select("id, name").eq("class_id", id),
    supabase.from("files").select("id, name, mime, created_at").eq("class_id", id).order("created_at", { ascending: false }),
    supabase.from("books").select("id, title, author, status, pages_read, pages_total").eq("class_id", id),
  ]);

  return (
    <div>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <ClassDot color={cls.color} className="size-4" />
            {cls.name}
          </span>
        }
        description={[cls.teacher, cls.room, cls.semester].filter(Boolean).join(" · ")}
        actions={
          <Link href="/classes" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}>
            <ArrowLeft className="size-4" /> All classes
          </Link>
        }
      />

      <Tabs defaultValue="notes">
        <TabsList className="flex-wrap">
          <TabsTrigger value="notes">Notes ({notes?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="tasks">Tasks ({tasks?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="events">Calendar ({events?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="study">Study guides ({studyGuides?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="cards">Flashcards ({decks?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="files">Files ({files?.length ?? 0})</TabsTrigger>
          <TabsTrigger value="books">Books ({books?.length ?? 0})</TabsTrigger>
        </TabsList>

        <TabsContent value="notes" className="mt-4">
          {!notes?.length ? (
            <Empty entity="notes" />
          ) : (
            <div className="grid gap-2">
              {notes.map((n) => (
                <Link key={n.id} href={`/notes/${n.id}`} className="rounded-xl border bg-background p-3 transition-colors hover:bg-muted/40">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{n.title}</span>
                    {n.pinned ? <Badge variant="secondary">pinned</Badge> : null}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Updated {format(new Date(n.updated_at), "MMM d")}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="tasks" className="mt-4">
          {!tasks?.length ? (
            <Empty entity="tasks" />
          ) : (
            <div className="grid gap-2">
              {tasks.map((t) => (
                <Card key={t.id}>
                  <CardContent className="flex items-center gap-3 py-3">
                    <span className="text-sm font-medium">{t.title}</span>
                    <Badge variant="outline" className="ml-auto text-[10px] uppercase">{t.priority}</Badge>
                    <Badge variant="secondary" className="text-[10px] uppercase">{t.status}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="events" className="mt-4">
          {!events?.length ? (
            <Empty entity="calendar events" />
          ) : (
            <div className="grid gap-2">
              {events.map((e) => (
                <Card key={e.id}>
                  <CardContent className="flex items-center gap-3 py-3">
                    <span className="text-sm font-medium">{e.title}</span>
                    <Badge variant="outline" className="ml-auto text-[10px] uppercase">{e.type}</Badge>
                    <span className="text-xs text-muted-foreground">{format(new Date(e.start_at), "MMM d, h:mm a")}</span>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="study" className="mt-4">
          {!studyGuides?.length ? <Empty entity="study guides" /> : (
            <div className="grid gap-2">
              {studyGuides.map((g) => (
                <Link key={g.id} href={`/study-guides/${g.id}`} className="rounded-xl border bg-background p-3 hover:bg-muted/40">
                  <div className="font-medium">{g.title}</div>
                  {g.exam_date ? <div className="text-xs text-muted-foreground">Exam {format(new Date(g.exam_date), "MMM d")}</div> : null}
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="cards" className="mt-4">
          {!decks?.length ? <Empty entity="flashcard decks" /> : (
            <div className="grid gap-2">
              {decks.map((d) => (
                <Link key={d.id} href={`/flashcards/${d.id}`} className="rounded-xl border bg-background p-3 hover:bg-muted/40">
                  {d.name}
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="files" className="mt-4">
          {!files?.length ? <Empty entity="files" /> : (
            <div className="grid gap-2">
              {files.map((f) => (
                <div key={f.id} className="flex items-center justify-between rounded-xl border bg-background p-3">
                  <span className="text-sm">{f.name}</span>
                  <span className="text-xs text-muted-foreground">{f.mime}</span>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="books" className="mt-4">
          {!books?.length ? <Empty entity="books" /> : (
            <div className="grid gap-2">
              {books.map((b) => (
                <Card key={b.id}>
                  <CardContent className="flex items-center gap-3 py-3">
                    <div>
                      <div className="text-sm font-medium">{b.title}</div>
                      <div className="text-xs text-muted-foreground">{b.author}</div>
                    </div>
                    <Badge variant="secondary" className="ml-auto text-[10px] uppercase">{b.status}</Badge>
                    {b.pages_total ? (
                      <span className="text-xs text-muted-foreground">{b.pages_read ?? 0}/{b.pages_total}</span>
                    ) : null}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Empty({ entity }: { entity: string }) {
  return (
    <EmptyState
      title={`No ${entity} yet`}
      description={`Add ${entity} from their dedicated page and tag this class.`}
    />
  );
}

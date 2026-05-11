import Link from "next/link";
import { format, formatDistanceToNow, isPast, isToday, startOfDay, endOfDay, addDays } from "date-fns";
import { CalendarDays, ClipboardList, GraduationCap, ListTodo, NotebookPen, Sparkles, Layers, BookMarked, Timer } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { priorityScore } from "@/lib/priority-score";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { ClassDot } from "@/components/app/colored-badge";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { supabase, user } = await requireUser();
  const todayStart = startOfDay(new Date()).toISOString();
  const todayEnd = endOfDay(new Date()).toISOString();
  const weekEnd = endOfDay(addDays(new Date(), 7)).toISOString();

  const [
    { data: profile },
    { data: classes },
    { data: tasks },
    { data: events },
    { data: dueCards },
    { data: studyGuides },
    { count: focusMinSum },
  ] = await Promise.all([
    supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
    supabase.from("classes").select("id, name, color").order("name"),
    supabase
      .from("tasks")
      .select("id, title, due_date, priority, status, class_id")
      .neq("status", "done")
      .order("due_date", { ascending: true, nullsFirst: false })
      .limit(50),
    supabase
      .from("calendar_events")
      .select("id, title, start_at, end_at, class_id, type, color")
      .gte("start_at", todayStart)
      .lte("start_at", weekEnd)
      .order("start_at"),
    supabase
      .from("flashcards")
      .select("id, front, deck_id, due_at")
      .lte("due_at", todayEnd)
      .order("due_at")
      .limit(8),
    supabase
      .from("study_guides")
      .select("id, title, exam_date")
      .order("exam_date", { ascending: true, nullsFirst: false })
      .limit(5),
    supabase
      .from("focus_sessions")
      .select("duration_min", { count: "exact", head: true })
      .gte("started_at", addDays(new Date(), -7).toISOString()),
  ]);

  const classMap = new Map(
    (classes ?? []).map((c) => [c.id, c])
  );
  const todayTasks = (tasks ?? []).filter(
    (t) => t.due_date && isToday(new Date(t.due_date))
  );
  const overdueTasks = (tasks ?? []).filter(
    (t) => t.due_date && isPast(new Date(t.due_date)) && !isToday(new Date(t.due_date))
  );
  const upcomingTasks = (tasks ?? [])
    .map((t) => ({ ...t, _score: priorityScore(t.priority, t.due_date) }))
    .sort((a, b) => b._score - a._score)
    .slice(0, 6);
  const todayEvents = (events ?? []).filter((e) => isToday(new Date(e.start_at)));
  const upcomingEvents = (events ?? []).filter(
    (e) => !isToday(new Date(e.start_at))
  );

  const completedThisWeek = await supabase
    .from("tasks")
    .select("id", { count: "exact", head: true })
    .eq("status", "done")
    .gte("updated_at", addDays(new Date(), -7).toISOString());
  const notesThisWeek = await supabase
    .from("notes")
    .select("id", { count: "exact", head: true })
    .gte("created_at", addDays(new Date(), -7).toISOString());

  const greetingName = profile?.display_name || user.email?.split("@")[0];
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div>
      <PageHeader
        title={`${greeting}, ${greetingName}`}
        description="Here's what's on deck today."
        actions={
          <>
            <Link href="/notes/new" className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "gap-2")}>
              <NotebookPen className="size-4" /> New note
            </Link>
            <Link href="/tasks" className={cn(buttonVariants({ size: "sm" }), "gap-2")}>
              <ListTodo className="size-4" /> Tasks
            </Link>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3 md:gap-5">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <CalendarDays className="size-4" /> Today
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {todayEvents.length === 0 && todayTasks.length === 0 ? (
              <p className="text-muted-foreground">Nothing on the schedule. Enjoy your day!</p>
            ) : (
              <>
                {todayEvents.map((e) => (
                  <div key={e.id} className="flex items-center gap-2">
                    <ClassDot color={e.color ?? classMap.get(e.class_id ?? "")?.color} />
                    <span className="font-medium">{e.title}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {format(new Date(e.start_at), "h:mm a")}
                    </span>
                  </div>
                ))}
                {todayTasks.map((t) => (
                  <div key={t.id} className="flex items-center gap-2">
                    <ListTodo className="size-3.5 text-muted-foreground" />
                    <span>{t.title}</span>
                    <Badge variant="secondary" className="ml-auto text-[10px]">
                      due today
                    </Badge>
                  </div>
                ))}
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Sparkles className="size-4" /> What to study next
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {(dueCards ?? []).length === 0 && (studyGuides ?? []).length === 0 ? (
              <p className="text-muted-foreground">No reviews due. You&apos;re ahead.</p>
            ) : (
              <>
                {(dueCards ?? []).map((c) => (
                  <div key={c.id} className="flex items-center gap-2">
                    <Layers className="size-3.5 text-muted-foreground" />
                    <span className="line-clamp-1">{c.front}</span>
                  </div>
                ))}
                {(studyGuides ?? []).slice(0, 3).map((g) => (
                  <div key={g.id} className="flex items-center gap-2">
                    <BookMarked className="size-3.5 text-muted-foreground" />
                    <Link href={`/study-guides/${g.id}`} className="hover:underline">
                      {g.title}
                    </Link>
                    {g.exam_date ? (
                      <span className="ml-auto text-xs text-muted-foreground">
                        in {formatDistanceToNow(new Date(g.exam_date))}
                      </span>
                    ) : null}
                  </div>
                ))}
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Timer className="size-4" /> This week
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-3 text-center">
              <Stat label="Tasks done" value={completedThisWeek.count ?? 0} />
              <Stat label="Notes added" value={notesThisWeek.count ?? 0} />
              <Stat label="Focus mins" value={focusMinSum ?? 0} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 md:gap-5">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming deadlines</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {overdueTasks.length === 0 && upcomingTasks.length === 0 ? (
              <EmptyState
                icon={ListTodo}
                title="Nothing due"
                description="You're all caught up. Add tasks from /tasks."
              />
            ) : (
              <>
                {overdueTasks.slice(0, 3).map((t) => (
                  <Row
                    key={t.id}
                    href={`/tasks#${t.id}`}
                    title={t.title}
                    color={classMap.get(t.class_id ?? "")?.color}
                    badge={
                      <Badge variant="destructive" className="text-[10px]">
                        overdue
                      </Badge>
                    }
                    sub={t.due_date ? format(new Date(t.due_date), "MMM d") : null}
                  />
                ))}
                {upcomingTasks.map((t) => (
                  <Row
                    key={t.id}
                    href={`/tasks#${t.id}`}
                    title={t.title}
                    color={classMap.get(t.class_id ?? "")?.color}
                    badge={
                      <Badge variant="secondary" className="text-[10px] uppercase">
                        {t.priority}
                      </Badge>
                    }
                    sub={t.due_date ? format(new Date(t.due_date), "MMM d") : "no due date"}
                  />
                ))}
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming events</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {upcomingEvents.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="No upcoming events"
                description="Add quizzes, exams, or study sessions from the calendar."
              />
            ) : (
              upcomingEvents.slice(0, 6).map((e) => (
                <Row
                  key={e.id}
                  href="/calendar"
                  title={e.title}
                  color={e.color ?? classMap.get(e.class_id ?? "")?.color}
                  badge={
                    <Badge variant="outline" className="text-[10px] uppercase">
                      {e.type}
                    </Badge>
                  }
                  sub={format(new Date(e.start_at), "EEE MMM d, h:mm a")}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Your classes</CardTitle>
            <Link href="/classes" className="text-sm text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {(classes ?? []).length === 0 ? (
              <EmptyState
                icon={GraduationCap}
                title="No classes yet"
                description="Add your classes to start organizing notes and tasks."
                action={
                  <Link href="/classes" className={buttonVariants({ size: "sm" })}>
                    Add a class
                  </Link>
                }
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {(classes ?? []).map((c) => (
                  <Link
                    key={c.id}
                    href={`/classes/${c.id}`}
                    className="flex items-center gap-3 rounded-xl border bg-background p-3 transition-colors hover:bg-muted/60"
                  >
                    <ClassDot color={c.color} className="size-3" />
                    <span className="text-sm font-medium">{c.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="text-2xl font-semibold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function Row({
  href,
  title,
  sub,
  color,
  badge,
}: {
  href: string;
  title: string;
  sub?: string | null;
  color?: string | null;
  badge?: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl border border-transparent px-2 py-2 transition-colors hover:border-border hover:bg-muted/40"
    >
      <ClassDot color={color} />
      <div className="min-w-0 flex-1">
        <div className="line-clamp-1 text-sm font-medium">{title}</div>
        {sub ? <div className="text-xs text-muted-foreground">{sub}</div> : null}
      </div>
      {badge}
    </Link>
  );
}

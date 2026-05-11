import { addDays, startOfDay } from "date-fns";

import { requireUser } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/app/empty-state";

export const dynamic = "force-dynamic";

export default async function WeeklyReviewPage() {
  const { supabase } = await requireUser();
  const sevenDaysAgo = startOfDay(addDays(new Date(), -7)).toISOString();
  const sevenDaysAhead = addDays(new Date(), 7).toISOString();

  const [
    { data: completed },
    { data: overdue },
    { data: upcoming },
    { data: notes },
    { data: focusSessions },
  ] = await Promise.all([
    supabase
      .from("tasks")
      .select("id, title, updated_at")
      .eq("status", "done")
      .gte("updated_at", sevenDaysAgo)
      .order("updated_at", { ascending: false }),
    supabase
      .from("tasks")
      .select("id, title, due_date")
      .neq("status", "done")
      .lt("due_date", new Date().toISOString())
      .order("due_date"),
    supabase
      .from("tasks")
      .select("id, title, due_date, priority")
      .neq("status", "done")
      .gte("due_date", new Date().toISOString())
      .lte("due_date", sevenDaysAhead)
      .order("due_date"),
    supabase
      .from("notes")
      .select("id, title, updated_at")
      .gte("created_at", sevenDaysAgo)
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("focus_sessions")
      .select("duration_min")
      .gte("started_at", sevenDaysAgo),
  ]);

  const focusMin = (focusSessions ?? []).reduce(
    (acc, s) => acc + (s.duration_min ?? 0),
    0
  );

  return (
    <div>
      <PageHeader
        title="Weekly review"
        description="Look back, reset, and plan the next 7 days."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Stat title="Tasks completed" value={completed?.length ?? 0} />
        <Stat title="Notes written" value={notes?.length ?? 0} />
        <Stat title="Focus minutes" value={focusMin} />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Overdue</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {!overdue?.length ? (
              <EmptyState title="Nothing overdue" description="Nice work." />
            ) : (
              overdue.map((t) => (
                <Row key={t.id} title={t.title} sub={`due ${new Date(t.due_date!).toLocaleDateString()}`} badge={<Badge variant="destructive">overdue</Badge>} />
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Upcoming this week</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {!upcoming?.length ? (
              <EmptyState title="No upcoming tasks" />
            ) : (
              upcoming.map((t) => (
                <Row
                  key={t.id}
                  title={t.title}
                  sub={t.due_date ? new Date(t.due_date).toLocaleDateString() : ""}
                  badge={<Badge variant="secondary">{t.priority}</Badge>}
                />
              ))
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Completed last 7 days</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {!completed?.length ? (
              <EmptyState title="Nothing completed yet" />
            ) : (
              completed.slice(0, 8).map((t) => <Row key={t.id} title={t.title} />)
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {!notes?.length ? (
              <EmptyState title="No new notes" />
            ) : (
              notes.map((n) => <Row key={n.id} title={n.title} />)
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <Card>
      <CardContent className="space-y-1 py-5 text-center">
        <div className="text-3xl font-semibold">{value}</div>
        <div className="text-xs uppercase tracking-wide text-muted-foreground">{title}</div>
      </CardContent>
    </Card>
  );
}

function Row({
  title,
  sub,
  badge,
}: {
  title: string;
  sub?: string | null;
  badge?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-background p-2 text-sm">
      <div className="min-w-0 flex-1">
        <div className="line-clamp-1 font-medium">{title}</div>
        {sub ? <div className="text-xs text-muted-foreground">{sub}</div> : null}
      </div>
      {badge}
    </div>
  );
}

import Link from "next/link";
import { format } from "date-fns";
import { ClipboardList, Plus } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { ClassDot } from "@/components/app/colored-badge";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { CreateTimelineDialog } from "./create-dialog";

export const dynamic = "force-dynamic";

export default async function TimelinesPage() {
  const { supabase } = await requireUser();
  const [{ data: timelines }, { data: classes }] = await Promise.all([
    supabase
      .from("timelines")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("classes").select("id, name, color").order("name"),
  ]);
  const classMap = new Map((classes ?? []).map((c) => [c.id, c]));
  return (
    <div>
      <PageHeader
        title="Timelines"
        description="Build history, study, or planning timelines."
        actions={<CreateTimelineDialog classes={classes ?? []} />}
      />
      {!timelines?.length ? (
        <EmptyState
          icon={ClipboardList}
          title="No timelines yet"
          description="Create one to map out an exam study plan or unit chronology."
          action={<CreateTimelineDialog classes={classes ?? []} />}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {timelines.map((t) => {
            const cls = classMap.get(t.class_id ?? "");
            return (
              <Link key={t.id} href={`/timelines/${t.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      {cls ? <ClassDot color={cls.color} /> : null}
                      {t.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    {t.mode === "study" && t.exam_date
                      ? `Exam ${format(new Date(t.exam_date), "MMM d")}`
                      : t.mode}
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

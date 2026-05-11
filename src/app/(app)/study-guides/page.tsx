import Link from "next/link";
import { format } from "date-fns";
import { BookMarked, Plus } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { ClassDot } from "@/components/app/colored-badge";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { cn } from "@/lib/utils";

import { CreateStudyGuideDialog } from "./create-dialog";

export const dynamic = "force-dynamic";

export default async function StudyGuidesPage() {
  const { supabase } = await requireUser();
  const [{ data: guides }, { data: classes }] = await Promise.all([
    supabase
      .from("study_guides")
      .select("*")
      .order("exam_date", { ascending: true, nullsFirst: false }),
    supabase.from("classes").select("id, name, color").order("name"),
  ]);
  const classMap = new Map((classes ?? []).map((c) => [c.id, c]));

  return (
    <div>
      <PageHeader
        title="Study guides"
        description="Build structured guides for upcoming exams."
        actions={<CreateStudyGuideDialog classes={classes ?? []} />}
      />
      {!guides?.length ? (
        <EmptyState
          icon={BookMarked}
          title="No study guides yet"
          description="Create one for your next exam — we'll give you a structured template."
          action={<CreateStudyGuideDialog classes={classes ?? []} />}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {guides.map((g) => {
            const cls = classMap.get(g.class_id ?? "");
            return (
              <Link key={g.id} href={`/study-guides/${g.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      {cls ? <ClassDot color={cls.color} /> : null}
                      {g.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    {g.exam_date ? `Exam ${format(new Date(g.exam_date), "MMM d")}` : "No exam date"}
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

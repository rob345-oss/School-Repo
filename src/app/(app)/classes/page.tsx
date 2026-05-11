import Link from "next/link";
import { GraduationCap, Plus } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ClassDot } from "@/components/app/colored-badge";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";

import { CreateClassDialog } from "./create-class-dialog";

export const dynamic = "force-dynamic";

export default async function ClassesPage() {
  const { supabase } = await requireUser();
  const { data: classes } = await supabase
    .from("classes")
    .select("id, name, teacher, room, color, semester")
    .order("name");

  return (
    <div>
      <PageHeader
        title="Classes"
        description="Your courses for this semester."
        actions={<CreateClassDialog />}
      />

      {!classes?.length ? (
        <EmptyState
          icon={GraduationCap}
          title="No classes yet"
          description="Add your first class to start organizing notes, tasks, and calendar events."
          action={<CreateClassDialog />}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((c) => (
            <Link key={c.id} href={`/classes/${c.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ClassDot color={c.color} />
                    {c.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  <div>{c.teacher ?? "No teacher set"}</div>
                  <div>
                    {c.room ?? "No room"} · {c.semester ?? "—"}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

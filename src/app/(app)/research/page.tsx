import Link from "next/link";
import { Microscope, Plus } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { ClassDot } from "@/components/app/colored-badge";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { CreateProjectDialog } from "./create-dialog";

export const dynamic = "force-dynamic";

export default async function ResearchPage() {
  const { supabase } = await requireUser();
  const [{ data: projects }, { data: classes }] = await Promise.all([
    supabase
      .from("research_projects")
      .select("id, title, description, class_id, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("classes").select("id, name, color").order("name"),
  ]);
  const classMap = new Map((classes ?? []).map((c) => [c.id, c]));

  return (
    <div>
      <PageHeader
        title="Research projects"
        description="Track sources, citations, and notes for any paper."
        actions={<CreateProjectDialog classes={classes ?? []} />}
      />
      {!projects?.length ? (
        <EmptyState
          icon={Microscope}
          title="No research projects yet"
          description="Start one for your next essay or research paper."
          action={<CreateProjectDialog classes={classes ?? []} />}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {projects.map((p) => {
            const cls = classMap.get(p.class_id ?? "");
            return (
              <Link key={p.id} href={`/research/${p.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      {cls ? <ClassDot color={cls.color} /> : null}
                      {p.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground line-clamp-2">
                    {p.description ?? "No description"}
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

import Link from "next/link";
import { format } from "date-fns";
import { NotebookPen, Pin, Plus, Star } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { ClassDot } from "@/components/app/colored-badge";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; class?: string }>;
}) {
  const sp = await searchParams;
  const { supabase } = await requireUser();

  let query = supabase
    .from("notes")
    .select("id, title, plain_text, class_id, pinned, favorite, updated_at")
    .order("pinned", { ascending: false })
    .order("updated_at", { ascending: false });
  if (sp.q) query = query.ilike("plain_text", `%${sp.q}%`);
  if (sp.class) query = query.eq("class_id", sp.class);

  const [{ data: notes }, { data: classes }] = await Promise.all([
    query,
    supabase.from("classes").select("id, name, color").order("name"),
  ]);
  const classMap = new Map((classes ?? []).map((c) => [c.id, c]));

  return (
    <div>
      <PageHeader
        title="Notes"
        description="Class notes, lecture summaries, ideas."
        actions={
          <Link href="/notes/new" className={cn(buttonVariants({ size: "sm" }), "gap-2")}>
            <Plus className="size-4" /> New note
          </Link>
        }
      />

      {!notes?.length ? (
        <EmptyState
          icon={NotebookPen}
          title="No notes yet"
          description="Start a note for any class. You can search and tag them later."
          action={
            <Link href="/notes/new" className={buttonVariants({ size: "sm" })}>
              Create your first note
            </Link>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((n) => {
            const c = classMap.get(n.class_id ?? "");
            return (
              <Link key={n.id} href={`/notes/${n.id}`}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardContent className="space-y-2 py-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold">
                        {n.pinned ? <Pin className="size-3.5 fill-amber-500 text-amber-500" /> : null}
                        {n.favorite ? <Star className="size-3.5 fill-amber-500 text-amber-500" /> : null}
                        <span className="line-clamp-1">{n.title}</span>
                      </div>
                    </div>
                    <p className="line-clamp-3 text-xs text-muted-foreground">
                      {n.plain_text || "No content yet."}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      {c ? (
                        <>
                          <ClassDot color={c.color} />
                          <span>{c.name}</span>
                          <span>·</span>
                        </>
                      ) : null}
                      <span>{format(new Date(n.updated_at), "MMM d")}</span>
                    </div>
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

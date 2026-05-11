import Link from "next/link";
import { Layers, Plus, Star } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { ClassDot } from "@/components/app/colored-badge";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { cn } from "@/lib/utils";
import { CreateDeckDialog } from "./create-deck-dialog";

export const dynamic = "force-dynamic";

export default async function FlashcardsPage() {
  const { supabase } = await requireUser();

  const [{ data: decks }, { data: classes }] = await Promise.all([
    supabase
      .from("flashcard_decks")
      .select("id, name, description, class_id, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("classes").select("id, name, color").order("name"),
  ]);

  const decksWithCounts = await Promise.all(
    (decks ?? []).map(async (d) => {
      const [{ count: total }, { count: due }] = await Promise.all([
        supabase
          .from("flashcards")
          .select("id", { count: "exact", head: true })
          .eq("deck_id", d.id),
        supabase
          .from("flashcards")
          .select("id", { count: "exact", head: true })
          .eq("deck_id", d.id)
          .lte("due_at", new Date().toISOString()),
      ]);
      return { ...d, total: total ?? 0, due: due ?? 0 };
    })
  );

  const classMap = new Map((classes ?? []).map((c) => [c.id, c]));

  return (
    <div>
      <PageHeader
        title="Flashcards"
        description="Spaced repetition decks per class."
        actions={<CreateDeckDialog classes={classes ?? []} />}
      />
      {!decksWithCounts.length ? (
        <EmptyState
          icon={Layers}
          title="No decks yet"
          description="Create a deck and add cards to start studying."
          action={<CreateDeckDialog classes={classes ?? []} />}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {decksWithCounts.map((d) => {
            const cls = classMap.get(d.class_id ?? "");
            return (
              <Card key={d.id}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base">
                    {cls ? <ClassDot color={cls.color} /> : null}
                    {d.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {d.description ?? "No description"}
                  </p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="secondary">{d.total} cards</Badge>
                    {d.due > 0 ? (
                      <Badge className="bg-amber-500/15 text-amber-700 border-amber-500/30 hover:bg-amber-500/20">
                        {d.due} due
                      </Badge>
                    ) : null}
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/flashcards/${d.id}`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "flex-1 justify-center")}
                    >
                      Manage
                    </Link>
                    <Link
                      href={`/flashcards/${d.id}/study`}
                      className={cn(buttonVariants({ size: "sm" }), "flex-1 justify-center")}
                    >
                      Study
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

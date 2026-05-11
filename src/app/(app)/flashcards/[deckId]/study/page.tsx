import { notFound } from "next/navigation";
import Link from "next/link";

import { requireUser } from "@/lib/auth";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/app/page-header";
import { cn } from "@/lib/utils";

import { StudyClient } from "./study-client";

export const dynamic = "force-dynamic";

export default async function StudyPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = await params;
  const { supabase } = await requireUser();
  const { data: deck } = await supabase
    .from("flashcard_decks")
    .select("name")
    .eq("id", deckId)
    .maybeSingle();
  if (!deck) notFound();

  const { data: cards } = await supabase
    .from("flashcards")
    .select("*")
    .eq("deck_id", deckId)
    .order("due_at", { ascending: true, nullsFirst: true });

  return (
    <div>
      <PageHeader
        title={`Studying — ${deck.name}`}
        actions={
          <Link
            href={`/flashcards/${deckId}`}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
          >
            <ArrowLeft className="size-4" /> Back to deck
          </Link>
        }
      />
      <StudyClient cards={cards ?? []} />
    </div>
  );
}

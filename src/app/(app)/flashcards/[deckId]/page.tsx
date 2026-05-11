import { notFound } from "next/navigation";
import Link from "next/link";

import { requireUser } from "@/lib/auth";
import { Button, buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/app/page-header";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

import { DeckManager } from "./deck-manager";

export const dynamic = "force-dynamic";

export default async function DeckPage({
  params,
}: {
  params: Promise<{ deckId: string }>;
}) {
  const { deckId } = await params;
  const { supabase } = await requireUser();
  const { data: deck } = await supabase
    .from("flashcard_decks")
    .select("*")
    .eq("id", deckId)
    .maybeSingle();
  if (!deck) notFound();
  const { data: cards } = await supabase
    .from("flashcards")
    .select("id, front, back, starred, due_at, confidence")
    .eq("deck_id", deckId)
    .order("created_at", { ascending: false });

  return (
    <div>
      <PageHeader
        title={deck.name}
        description={deck.description ?? "Manage your cards or jump into study mode."}
        actions={
          <>
            <Link href="/flashcards" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}>
              <ArrowLeft className="size-4" /> All decks
            </Link>
            <Link href={`/flashcards/${deckId}/study`} className={buttonVariants({ size: "sm" })}>
              Study
            </Link>
          </>
        }
      />
      <DeckManager deckId={deckId} initialCards={cards ?? []} />
    </div>
  );
}

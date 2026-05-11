"use client";

import * as React from "react";
import { Plus, Trash2, Star } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/app/empty-state";
import { ConfirmDialog } from "@/components/app/confirm-dialog";

import { createFlashcard, deleteFlashcard } from "@/app/actions";

type Card = {
  id: string;
  front: string;
  back: string;
  starred: boolean;
  due_at: string | null;
  confidence: string | null;
};

export function DeckManager({
  deckId,
  initialCards,
}: {
  deckId: string;
  initialCards: Card[];
}) {
  const [cards, setCards] = React.useState(initialCards);
  const [front, setFront] = React.useState("");
  const [back, setBack] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    setPending(true);
    try {
      await createFlashcard(deckId, front.trim(), back.trim());
      toast.success("Card added");
      setFront("");
      setBack("");
      // Optimistic refresh — caller will revalidate next nav
      setCards((p) => [
        {
          id: crypto.randomUUID(),
          front: front.trim(),
          back: back.trim(),
          starred: false,
          due_at: new Date().toISOString(),
          confidence: null,
        },
        ...p,
      ]);
    } catch {
      toast.error("Could not add card");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr,400px]">
      <div>
        {cards.length === 0 ? (
          <EmptyState
            title="No cards yet"
            description="Add your first card with the form on the right."
          />
        ) : (
          <div className="grid gap-2">
            {cards.map((c) => (
              <Card key={c.id}>
                <CardContent className="flex items-start gap-3 py-3">
                  {c.starred ? <Star className="size-4 fill-amber-500 text-amber-500" /> : null}
                  <div className="grid grid-cols-2 gap-3 flex-1">
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Front</div>
                      <div className="text-sm">{c.front}</div>
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">Back</div>
                      <div className="text-sm">{c.back}</div>
                    </div>
                  </div>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => setConfirmDeleteId(c.id)}
                    title="Delete"
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      <Card>
        <CardContent className="space-y-3 py-4">
          <h3 className="text-sm font-semibold">Add a card</h3>
          <form onSubmit={add} className="grid gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="front">Front</Label>
              <Input
                id="front"
                value={front}
                onChange={(e) => setFront(e.target.value)}
                placeholder="Mitochondria"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="back">Back</Label>
              <Textarea
                id="back"
                value={back}
                onChange={(e) => setBack(e.target.value)}
                rows={3}
                placeholder="Powerhouse of the cell — produces ATP"
              />
            </div>
            <Button type="submit" className="gap-2" disabled={pending}>
              <Plus className="size-4" />
              {pending ? "Adding…" : "Add card"}
            </Button>
          </form>
        </CardContent>
      </Card>
      <ConfirmDialog
        open={!!confirmDeleteId}
        onOpenChange={(v) => !v && setConfirmDeleteId(null)}
        title="Delete card?"
        onConfirm={async () => {
          if (!confirmDeleteId) return;
          await deleteFlashcard(confirmDeleteId);
          setCards((p) => p.filter((c) => c.id !== confirmDeleteId));
          toast.success("Card deleted");
        }}
      />
    </div>
  );
}

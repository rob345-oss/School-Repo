"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/app/empty-state";
import { nextReview } from "@/lib/srs";

import { reviewFlashcard } from "@/app/actions";

type Card = {
  id: string;
  front: string;
  back: string;
  starred: boolean;
  ease: number;
  interval_days: number;
  due_at: string | null;
  confidence?: "again" | "hard" | "good" | "easy" | null;
};

export function StudyClient({ cards }: { cards: Card[] }) {
  if (!cards.length) {
    return (
      <EmptyState
        title="Nothing to study yet"
        description="Add some cards to this deck first."
      />
    );
  }
  return (
    <Tabs defaultValue="flip">
      <TabsList>
        <TabsTrigger value="flip">Flip</TabsTrigger>
        <TabsTrigger value="mc">Multiple choice</TabsTrigger>
        <TabsTrigger value="written">Written</TabsTrigger>
      </TabsList>
      <TabsContent value="flip" className="mt-4">
        <FlipMode cards={cards} />
      </TabsContent>
      <TabsContent value="mc" className="mt-4">
        <MCMode cards={cards} />
      </TabsContent>
      <TabsContent value="written" className="mt-4">
        <WrittenMode cards={cards} />
      </TabsContent>
    </Tabs>
  );
}

function useDeckQueue(initial: Card[]) {
  const [queue, setQueue] = React.useState(initial);
  const [done, setDone] = React.useState(0);
  const card = queue[0];

  async function rate(confidence: "again" | "hard" | "good" | "easy") {
    if (!card) return;
    const upd = nextReview(confidence, card.interval_days, card.ease);
    try {
      await reviewFlashcard(card.id, {
        confidence,
        ease: upd.ease,
        interval_days: upd.intervalDays,
        due_at: upd.dueAt,
      });
    } catch {
      toast.error("Save failed");
    }
    setQueue((p) => p.slice(1));
    setDone((d) => d + 1);
  }

  async function star() {
    if (!card) return;
    try {
      await reviewFlashcard(card.id, {
        confidence: card.confidence ?? "good",
        ease: card.ease,
        interval_days: card.interval_days,
        due_at: card.due_at ?? new Date().toISOString(),
        starred: !card.starred,
      } as never);
      setQueue((p) => p.map((c, i) => (i === 0 ? { ...c, starred: !c.starred } : c)));
    } catch {
      toast.error("Save failed");
    }
  }

  return { card, queue, done, rate, star };
}

function FlipMode({ cards }: { cards: Card[] }) {
  const { card, done, rate, star } = useDeckQueue(cards);
  const [flipped, setFlipped] = React.useState(false);

  React.useEffect(() => {
    setFlipped(false);
  }, [card?.id]);

  if (!card) {
    return (
      <EmptyState
        title="Done!"
        description={`You reviewed ${done} cards. Great work.`}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-xs text-muted-foreground">{done} reviewed · {cards.length - done} remaining</div>
      <Card
        className="cursor-pointer select-none"
        onClick={() => setFlipped((f) => !f)}
      >
        <CardContent className="flex min-h-64 items-center justify-center p-8 text-center text-2xl font-medium">
          {flipped ? card.back : card.front}
        </CardContent>
      </Card>
      <div className="flex flex-wrap gap-2">
        {flipped ? (
          <>
            <Button variant="destructive" onClick={() => rate("again")}>Again</Button>
            <Button variant="outline" onClick={() => rate("hard")}>Hard</Button>
            <Button onClick={() => rate("good")}>Good</Button>
            <Button variant="secondary" onClick={() => rate("easy")}>Easy</Button>
          </>
        ) : (
          <Button onClick={() => setFlipped(true)}>Show answer</Button>
        )}
        <Button variant="ghost" size="icon-sm" onClick={star} className="ml-auto">
          <Star className={card.starred ? "size-4 fill-amber-500 text-amber-500" : "size-4"} />
        </Button>
      </div>
    </div>
  );
}

function MCMode({ cards }: { cards: Card[] }) {
  const { card, done, rate } = useDeckQueue(cards);
  const [picked, setPicked] = React.useState<string | null>(null);

  const options = React.useMemo(() => {
    if (!card) return [];
    const distractors = cards
      .filter((c) => c.id !== card.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((c) => c.back);
    return [card.back, ...distractors].sort(() => Math.random() - 0.5);
  }, [card, cards]);

  React.useEffect(() => {
    setPicked(null);
  }, [card?.id]);

  if (!card) return <EmptyState title="Done!" description={`Reviewed ${done} cards.`} />;
  return (
    <div className="space-y-4">
      <div className="text-xs text-muted-foreground">{done} reviewed</div>
      <Card>
        <CardContent className="p-8 text-2xl font-medium text-center">
          {card.front}
        </CardContent>
      </Card>
      <div className="grid gap-2">
        {options.map((opt) => {
          const correct = opt === card.back;
          const showResult = picked !== null;
          return (
            <button
              key={opt}
              onClick={() => setPicked(opt)}
              disabled={showResult}
              className={`rounded-xl border p-3 text-left transition-colors ${
                showResult
                  ? correct
                    ? "border-emerald-500 bg-emerald-500/10"
                    : opt === picked
                      ? "border-destructive bg-destructive/10"
                      : "opacity-60"
                  : "hover:bg-muted/60"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {picked !== null ? (
        <div className="flex gap-2">
          <Button variant="destructive" onClick={() => rate("again")}>Again</Button>
          <Button onClick={() => rate(picked === card.back ? "good" : "hard")}>
            Continue
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function WrittenMode({ cards }: { cards: Card[] }) {
  const { card, done, rate } = useDeckQueue(cards);
  const [answer, setAnswer] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);

  React.useEffect(() => {
    setAnswer("");
    setSubmitted(false);
  }, [card?.id]);

  if (!card) return <EmptyState title="Done!" description={`Reviewed ${done} cards.`} />;

  function similarity(a: string, b: string) {
    const aa = a.toLowerCase().trim();
    const bb = b.toLowerCase().trim();
    if (!aa || !bb) return 0;
    if (aa === bb) return 1;
    if (bb.includes(aa) || aa.includes(bb)) return 0.7;
    const aw = new Set(aa.split(/\s+/));
    const bw = new Set(bb.split(/\s+/));
    let common = 0;
    aw.forEach((w) => bw.has(w) && common++);
    return common / Math.max(aw.size, bw.size);
  }
  const score = similarity(answer, card.back);

  return (
    <div className="space-y-4">
      <div className="text-xs text-muted-foreground">{done} reviewed</div>
      <Card>
        <CardContent className="p-8 text-center text-2xl font-medium">
          {card.front}
        </CardContent>
      </Card>
      <Input
        placeholder="Type your answer…"
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        disabled={submitted}
        onKeyDown={(e) => {
          if (e.key === "Enter") setSubmitted(true);
        }}
      />
      {submitted ? (
        <Card>
          <CardContent className="space-y-2 p-4 text-sm">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Correct answer</div>
            <div className="font-medium">{card.back}</div>
            <div className="text-xs text-muted-foreground">
              Match: {(score * 100).toFixed(0)}%
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="destructive" size="sm" onClick={() => rate("again")}>Again</Button>
              <Button variant="outline" size="sm" onClick={() => rate("hard")}>Hard</Button>
              <Button size="sm" onClick={() => rate("good")}>Good</Button>
              <Button variant="secondary" size="sm" onClick={() => rate("easy")}>Easy</Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Button onClick={() => setSubmitted(true)}>Check</Button>
      )}
    </div>
  );
}

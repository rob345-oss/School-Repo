import { CheckCircle2, Circle } from "lucide-react";

import { GrowthPageHeader } from "@/components/growth/growth-page-header";
import { GrowthPanel, GrowthPanelTitle } from "@/components/growth/growth-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

import { createGrowthTodo, deleteGrowthTodo, toggleGrowthTodo } from "./actions";

export const dynamic = "force-dynamic";

const field =
  "rounded-xl border-[var(--growth-surface-border)] bg-white/50 text-[var(--growth-ink)] dark:bg-black/20";

export default async function GrowthTodosPage() {
  const { supabase, user } = await requireUser();
  const { data: todos } = await supabase
    .from("growth_todos")
    .select("id, title, done, due_date, notes, created_at")
    .eq("user_id", user.id)
    .order("done", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-10">
      <GrowthPageHeader
        eyebrow="Execution"
        title="Todos"
        description="A short, personal list for Growth OS — not tied to classes. Check things off without opening your school task manager."
      />

      <GrowthPanel padding="md">
        <GrowthPanelTitle className="mb-4">Add a todo</GrowthPanelTitle>
        <form action={createGrowthTodo} className="space-y-4">
          <Input
            name="title"
            placeholder="What needs to happen?"
            required
            className={cn("h-11", field)}
          />
          <div className="flex flex-wrap gap-3">
            <Input
              name="due_date"
              type="date"
              className={cn("h-11 max-w-xs", field)}
              aria-label="Due date (optional)"
            />
          </div>
          <Textarea
            name="notes"
            rows={2}
            placeholder="Optional context"
            className={field}
          />
          <Button
            type="submit"
            className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-8 text-white shadow-lg shadow-teal-500/20"
          >
            Add todo
          </Button>
        </form>
      </GrowthPanel>

      <div className="space-y-3">
        {!todos?.length ? (
          <p className="text-center text-sm text-[var(--growth-ink-muted)]">
            Nothing here yet. Add one thing you can finish today.
          </p>
        ) : (
          todos.map((t) => (
            <GrowthPanel
              key={t.id}
              padding="md"
              className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="flex min-w-0 flex-1 gap-3">
                <form action={toggleGrowthTodo.bind(null, t.id, !t.done)} className="shrink-0 pt-0.5">
                  <button
                    type="submit"
                    className="text-[var(--growth-ring)] transition-opacity hover:opacity-80"
                    aria-label={t.done ? "Mark as not done" : "Mark as done"}
                  >
                    {t.done ? (
                      <CheckCircle2 className="size-6 text-emerald-500" />
                    ) : (
                      <Circle className="size-6 text-[var(--growth-ink-muted)]" />
                    )}
                  </button>
                </form>
                <div className="min-w-0 space-y-1">
                  <p
                    className={cn(
                      "font-medium text-[var(--growth-ink)]",
                      t.done && "text-[var(--growth-ink-muted)] line-through",
                    )}
                  >
                    {t.title}
                  </p>
                  <div className="space-y-1 text-sm text-[var(--growth-ink-muted)]">
                    {t.due_date ? (
                      <p>
                        <span className="font-medium text-[var(--growth-ink)]">Due — </span>
                        {t.due_date}
                      </p>
                    ) : null}
                    {t.notes ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{t.notes}</p>
                    ) : null}
                  </div>
                </div>
              </div>
              <form action={deleteGrowthTodo.bind(null, t.id)} className="shrink-0">
                <Button type="submit" variant="ghost" size="sm">
                  Delete
                </Button>
              </form>
            </GrowthPanel>
          ))
        )}
      </div>
    </div>
  );
}

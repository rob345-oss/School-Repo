import { notFound } from "next/navigation";

import { GrowthPageHeader } from "@/components/growth/growth-page-header";
import { GrowthPanel, GrowthPanelTitle } from "@/components/growth/growth-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import {
  addPlaybookStep,
  deletePlaybookStep,
  togglePlaybookStepDone,
} from "../actions";

export const dynamic = "force-dynamic";

const field =
  "rounded-xl border-[var(--growth-surface-border)] bg-white/50 text-[var(--growth-ink)] dark:bg-black/20";

export default async function GrowthPlaybookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, user } = await requireUser();

  const { data: book } = await supabase
    .from("playbooks")
    .select("id, title, description")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!book) notFound();

  const { data: steps } = await supabase
    .from("playbook_steps")
    .select("id, title, body, done, position")
    .eq("playbook_id", id)
    .order("position");

  return (
    <div className="space-y-10">
      <GrowthPageHeader
        eyebrow="Playbook"
        title={book.title}
        description={book.description ?? "Steps you can check off every time you run this flow."}
      />

      <GrowthPanel padding="md">
        <GrowthPanelTitle className="mb-4">Add step</GrowthPanelTitle>
        <form action={addPlaybookStep} className="space-y-4">
          <input type="hidden" name="playbook_id" value={id} />
          <Input
            name="title"
            placeholder="Step title"
            required
            className={cn("h-11", field)}
          />
          <Textarea
            name="body"
            rows={2}
            placeholder="Notes (optional)"
            className={field}
          />
          <Button
            type="submit"
            className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-8 text-white shadow-lg shadow-teal-500/20"
          >
            Add step
          </Button>
        </form>
      </GrowthPanel>

      <div className="space-y-3">
        {!steps?.length ? (
          <p className="text-sm text-[var(--growth-ink-muted)]">
            Break this playbook into atomic steps.
          </p>
        ) : (
          steps.map((s) => (
            <GrowthPanel
              key={s.id}
              padding="sm"
              className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <form action={togglePlaybookStepDone.bind(null, s.id, !s.done)}>
                    <Button
                      type="submit"
                      size="sm"
                      variant={s.done ? "default" : "outline"}
                      className={cn(
                        "rounded-full",
                        s.done &&
                          "bg-gradient-to-r from-emerald-500 to-teal-600 text-white border-0 shadow-md shadow-teal-500/20",
                      )}
                    >
                      {s.done ? "Done" : "Mark done"}
                    </Button>
                  </form>
                  <span
                    className={cn(
                      "font-medium text-[var(--growth-ink)]",
                      s.done &&
                        "text-[var(--growth-ink-muted)] line-through decoration-emerald-500/40",
                    )}
                  >
                    {s.title}
                  </span>
                </div>
                {s.body ? (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--growth-ink-muted)]">
                    {s.body}
                  </p>
                ) : null}
              </div>
              <form action={deletePlaybookStep.bind(null, s.id, id)}>
                <Button type="submit" variant="ghost" size="sm">
                  Remove
                </Button>
              </form>
            </GrowthPanel>
          ))
        )}
      </div>
    </div>
  );
}

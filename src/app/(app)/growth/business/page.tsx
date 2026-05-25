import { GrowthPageHeader } from "@/components/growth/growth-page-header";
import { GrowthPanel, GrowthPanelTitle } from "@/components/growth/growth-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import {
  createBusinessIdea,
  deleteBusinessIdea,
  updateIdeaStatus,
} from "./actions";

export const dynamic = "force-dynamic";

const statuses = ["backlog", "exploring", "parked", "done"] as const;

const field =
  "rounded-xl border-[var(--growth-surface-border)] bg-white/50 text-[var(--growth-ink)] dark:bg-black/20";

export default async function GrowthBusinessPage() {
  const { supabase, user } = await requireUser();
  const { data: ideas, error: ideasError } = await supabase
    .from("business_ideas")
    .select("id, title, problem, solution, notes, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (ideasError) {
    throw new Error(
      `Could not load business ideas: ${ideasError.message} (${ideasError.code})`,
    );
  }

  const ideasList = ideas ?? [];

  return (
    <div className="space-y-10">
      <GrowthPageHeader
        eyebrow="Ventures"
        title="Business ideas"
        description="A founder wall without the spreadsheet — problems, sketches, and notes in one calm stream."
      />

      <GrowthPanel padding="md">
        <GrowthPanelTitle className="mb-4">New idea</GrowthPanelTitle>
        <form action={createBusinessIdea} className="space-y-4">
          <Input
            name="title"
            placeholder="Working title"
            required
            className={cn("h-11", field)}
          />
          <Textarea
            name="problem"
            rows={2}
            placeholder="Who hurts, and why?"
            className={field}
          />
          <Textarea
            name="solution"
            rows={2}
            placeholder="Your unfair angle"
            className={field}
          />
          <Textarea name="notes" rows={2} placeholder="Links, risks, sparks" className={field} />
          <Button
            type="submit"
            className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-8 text-white shadow-lg shadow-teal-500/20"
          >
            Save idea
          </Button>
        </form>
      </GrowthPanel>

      <div className="space-y-4">
        {!ideasList.length ? (
          <p className="text-sm text-[var(--growth-ink-muted)]">
            Capture the next thing that won&apos;t leave your head.
          </p>
        ) : (
          ideasList.map((idea) => (
            <GrowthPanel key={idea.id} padding="md">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <h3 className="text-lg font-semibold tracking-tight text-[var(--growth-ink)]">
                  {idea.title}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  {statuses.map((st) => (
                    <form key={st} action={updateIdeaStatus.bind(null, idea.id, st)}>
                      <Button
                        type="submit"
                        size="sm"
                        variant={idea.status === st ? "default" : "outline"}
                        className={cn(
                          "h-7 rounded-full px-2.5 text-[11px] capitalize",
                          idea.status === st &&
                            "border-0 bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm",
                        )}
                      >
                        {st}
                      </Button>
                    </form>
                  ))}
                  <form action={deleteBusinessIdea.bind(null, idea.id)}>
                    <Button type="submit" variant="ghost" size="sm">
                      Delete
                    </Button>
                  </form>
                </div>
              </div>
              <div className="space-y-3 text-sm leading-relaxed">
                <Badge
                  variant="secondary"
                  className="rounded-full border-[var(--growth-surface-border)] bg-[var(--growth-surface)] capitalize"
                >
                  {idea.status}
                </Badge>
                {idea.problem ? (
                  <p className="text-[var(--growth-ink-muted)]">
                    <span className="font-medium text-[var(--growth-ink)]">Problem — </span>
                    {idea.problem}
                  </p>
                ) : null}
                {idea.solution ? (
                  <p className="text-[var(--growth-ink-muted)]">
                    <span className="font-medium text-[var(--growth-ink)]">Angle — </span>
                    {idea.solution}
                  </p>
                ) : null}
                {idea.notes ? (
                  <p className="text-[var(--growth-ink-muted)]">{idea.notes}</p>
                ) : null}
              </div>
            </GrowthPanel>
          ))
        )}
      </div>
    </div>
  );
}

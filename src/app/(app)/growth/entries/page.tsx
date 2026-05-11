import { GrowthPageHeader } from "@/components/growth/growth-page-header";
import { GrowthPanel, GrowthPanelTitle } from "@/components/growth/growth-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { createGrowthEntry, deleteGrowthEntry } from "./actions";

export const dynamic = "force-dynamic";

const field =
  "rounded-xl border-[var(--growth-surface-border)] bg-white/50 text-[var(--growth-ink)] dark:bg-black/20";

export default async function GrowthEntriesPage() {
  const { supabase, user } = await requireUser();
  const { data: entries } = await supabase
    .from("growth_entries")
    .select("id, title, body, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="space-y-10">
      <GrowthPageHeader
        eyebrow="Reflect"
        title="Journal"
        description="Reflect-longform space — slower than capture, softer than tasks. Write to think."
      />

      <GrowthPanel padding="md">
        <GrowthPanelTitle className="mb-4">New entry</GrowthPanelTitle>
        <form action={createGrowthEntry} className="space-y-4">
          <Input name="title" placeholder="Title" className={cn("h-11", field)} />
          <Textarea
            name="body"
            rows={8}
            placeholder="What shifted your perspective today?"
            className={cn("min-h-[200px] resize-y leading-relaxed", field)}
          />
          <Button
            type="submit"
            className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-8 text-white shadow-lg shadow-teal-500/20"
          >
            Save entry
          </Button>
        </form>
      </GrowthPanel>

      <div className="space-y-4">
        {!entries?.length ? (
          <p className="text-center text-sm text-[var(--growth-ink-muted)]">
            Your journal stays private to this workspace.
          </p>
        ) : (
          entries.map((e) => (
            <GrowthPanel key={e.id} padding="lg">
              <div className="mb-4 flex items-start justify-between gap-3">
                <h3 className="text-xl font-semibold tracking-tight text-[var(--growth-ink)]">
                  {e.title}
                </h3>
                <form action={deleteGrowthEntry.bind(null, e.id)}>
                  <Button type="submit" variant="ghost" size="sm">
                    Delete
                  </Button>
                </form>
              </div>
              <p className="whitespace-pre-wrap text-[15px] leading-[1.7] text-[var(--growth-ink-muted)]">
                {e.body || "—"}
              </p>
              <p className="mt-6 text-xs font-medium uppercase tracking-[0.14em] text-[var(--growth-ink-muted)]">
                {new Date(e.created_at).toLocaleString()}
              </p>
            </GrowthPanel>
          ))
        )}
      </div>
    </div>
  );
}

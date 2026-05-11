import { GrowthPageHeader } from "@/components/growth/growth-page-header";
import { GrowthPanel, GrowthPanelTitle } from "@/components/growth/growth-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import {
  createCaptureItem,
  deleteCaptureItem,
  toggleCaptureArchived,
} from "./actions";

export const dynamic = "force-dynamic";

const field =
  "rounded-xl border-[var(--growth-surface-border)] bg-white/50 text-[var(--growth-ink)] dark:bg-black/20";

export default async function GrowthCapturePage() {
  const { supabase, user } = await requireUser();
  const { data: items } = await supabase
    .from("capture_items")
    .select("id, kind, title, body, archived, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(80);

  return (
    <div className="space-y-10">
      <GrowthPageHeader
        eyebrow="Inbox"
        title="Capture"
        description="Linear-speed capture: drop thoughts here before they become tasks, docs, or decisions."
      />

      <GrowthPanel padding="md">
        <GrowthPanelTitle className="mb-4">Quick add</GrowthPanelTitle>
        <form action={createCaptureItem} className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <select
              name="kind"
              className={cn(
                "h-11 min-w-[7.5rem] px-3 text-sm font-medium text-[var(--growth-ink)]",
                field,
              )}
              defaultValue="note"
            >
              <option value="note">Note</option>
              <option value="task">Task</option>
              <option value="idea">Idea</option>
            </select>
            <Input
              name="title"
              placeholder="Title"
              required
              className={cn("h-11 min-w-[200px] flex-1", field)}
            />
          </div>
          <Textarea
            name="body"
            rows={3}
            placeholder="Optional detail — keep it lightweight."
            className={cn("min-h-[88px] resize-y", field)}
          />
          <Button
            type="submit"
            className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-8 text-white shadow-lg shadow-teal-500/20"
          >
            Save to inbox
          </Button>
        </form>
      </GrowthPanel>

      <div className="space-y-3">
        {!items?.length ? (
          <p className="text-center text-sm text-[var(--growth-ink-muted)]">
            Inbox is clear. Ideas will land here.
          </p>
        ) : (
          items.map((item) => (
            <GrowthPanel
              key={item.id}
              padding="sm"
              className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="secondary"
                    className="rounded-full border-[var(--growth-surface-border)] bg-[var(--growth-surface)] capitalize text-[var(--growth-ink)]"
                  >
                    {item.kind}
                  </Badge>
                  {item.archived ? (
                    <Badge
                      variant="outline"
                      className="rounded-full border-dashed text-[var(--growth-ink-muted)]"
                    >
                      Archived
                    </Badge>
                  ) : null}
                </div>
                <p className="font-medium text-[var(--growth-ink)]">{item.title}</p>
                {item.body ? (
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--growth-ink-muted)]">
                    {item.body}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 gap-2">
                <form
                  action={toggleCaptureArchived.bind(
                    null,
                    item.id,
                    !item.archived,
                  )}
                >
                  <Button
                    type="submit"
                    variant="outline"
                    size="sm"
                    className="rounded-full border-[var(--growth-surface-border)]"
                  >
                    {item.archived ? "Restore" : "Archive"}
                  </Button>
                </form>
                <form action={deleteCaptureItem.bind(null, item.id)}>
                  <Button type="submit" variant="ghost" size="sm">
                    Delete
                  </Button>
                </form>
              </div>
            </GrowthPanel>
          ))
        )}
      </div>
    </div>
  );
}

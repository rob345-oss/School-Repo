"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  actionCreateBlocker,
  actionDeleteBlocker,
  actionResolveBlocker,
} from "@/app/(app)/growth/business-build/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type {
  BusinessBlocker,
  BusinessBuildMilestone,
  BusinessBuildTask,
  BusinessDistributionChannel,
} from "@/types/business-build";

export function BlockersPanel({
  allBlockers,
  tasks,
  channels,
  milestones,
}: {
  allBlockers: BusinessBlocker[];
  tasks: BusinessBuildTask[];
  channels: BusinessDistributionChannel[];
  milestones: BusinessBuildMilestone[];
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);

  async function refresh() {
    router.refresh();
  }

  const unresolved = allBlockers.filter((b) => !b.is_resolved);
  const resolved = allBlockers.filter((b) => b.is_resolved);
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" className="gap-1" onClick={() => setOpen(true)}>
          <Plus className="size-3.5" /> Log blocker
        </Button>
      </div>

      {unresolved.length === 0 ? (
        <Card className="growth-os-root border-dashed border-[var(--growth-surface-border)]">
          <CardContent className="py-10 text-center text-sm text-[var(--growth-ink-muted)]">
            No unresolved cross-team blockers. When something stalls the whole company, log it here
            and link it to a task, channel, or milestone.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {unresolved.map((b) => (
            <Card
              key={b.id}
              className="growth-os-root border-amber-500/35 bg-amber-500/[0.06]"
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-base text-amber-950 dark:text-amber-50">
                  {b.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {b.description ? <p className="text-muted-foreground">{b.description}</p> : null}
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="gap-1"
                    onClick={async () => {
                      try {
                        await actionResolveBlocker(b.id, true);
                        toast.success("Resolved");
                        await refresh();
                      } catch {
                        toast.error("Failed");
                      }
                    }}
                  >
                    <CheckCircle2 className="size-3.5" /> Resolve
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive"
                    onClick={async () => {
                      if (!confirm("Delete blocker record?")) return;
                      try {
                        await actionDeleteBlocker(b.id);
                        toast.success("Deleted");
                        await refresh();
                      } catch {
                        toast.error("Failed");
                      }
                    }}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {resolved.length > 0 ? (
        <div className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Resolved ({resolved.length})
          </h3>
          {resolved.slice(0, 8).map((b) => (
            <Card key={b.id} className="border-muted bg-muted/20">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground line-through">{b.title}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Log cross-cutting blocker</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-3"
            action={async (fd) => {
              try {
                await actionCreateBlocker(fd);
                toast.success("Logged");
                setOpen(false);
                await refresh();
              } catch {
                toast.error("Failed");
              }
            }}
          >
            <Label htmlFor="bl-t">Title *</Label>
            <Input id="bl-t" name="title" required />
            <Label htmlFor="bl-d">Description</Label>
            <Textarea id="bl-d" name="description" rows={3} />
            <div>
              <Label>Related product task</Label>
              <select
                name="product_task_id"
                className="mt-1 flex h-9 w-full rounded-md border px-2 text-sm"
                defaultValue=""
              >
                <option value="">—</option>
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Related distribution row</Label>
              <select
                name="distribution_channel_id"
                className="mt-1 flex h-9 w-full rounded-md border px-2 text-sm"
                defaultValue=""
              >
                <option value="">—</option>
                {channels.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.channel_label ?? c.channel_kind}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Related milestone</Label>
              <select
                name="milestone_id"
                className="mt-1 flex h-9 w-full rounded-md border px-2 text-sm"
                defaultValue=""
              >
                <option value="">—</option>
                {milestones.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title}
                  </option>
                ))}
              </select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

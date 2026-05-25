"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, LayoutGrid, Table2 } from "lucide-react";
import { toast } from "sonner";

import {
  actionCreateDistributionChannel,
  actionDeleteDistributionChannel,
  actionReorderDistributionChannels,
  actionUpdateDistributionChannel,
} from "@/app/(app)/growth/business-build/actions";
import {
  BusinessBuildKanban,
  type KanbanRow,
} from "@/components/business-build/business-build-kanban";
import { PriorityBadge } from "@/components/business-build/priority-badge";
import { ProgressBar } from "@/components/business-build/progress-bar";
import { TaskStatusBadge } from "@/components/business-build/task-status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { DISTRIBUTION_CHANNEL_LABEL_PRESETS } from "@/lib/business-build/presets";
import type {
  BusinessDistributionChannel,
  BusinessDistributionChannelKind,
  BusinessPriority,
  BusinessTaskStatus,
} from "@/types/business-build";

const KINDS: BusinessDistributionChannelKind[] = [
  "landing_page",
  "waitlist",
  "seo",
  "social_content",
  "cold_outreach",
  "partnerships",
  "paid_ads",
  "community",
  "referrals",
  "email_list",
  "launch_plan",
  "customer_interviews",
  "sales_pipeline",
  "case_studies",
  "testimonials",
  "other",
];

const STATUSES: BusinessTaskStatus[] = [
  "not_started",
  "planning",
  "in_progress",
  "blocked",
  "testing",
  "shipped",
];

const PRIORITIES: BusinessPriority[] = ["low", "medium", "high", "critical"];

function NativeSelect({
  name,
  options,
  defaultValue,
}: {
  name: string;
  options: string[];
  defaultValue: string;
}) {
  return (
    <select
      name={name}
      defaultValue={defaultValue}
      className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o.replace("_", " ")}
        </option>
      ))}
    </select>
  );
}

function toRows(channels: BusinessDistributionChannel[]): KanbanRow[] {
  return channels.map((c) => ({
    id: c.id,
    status: c.status,
    kanban_order: c.kanban_order,
    title: c.channel_label?.trim() || c.channel_kind.replace("_", " "),
    subtitle: c.strategy,
    priority: c.priority,
  }));
}

export function DistributionTracker({
  channels,
}: {
  channels: BusinessDistributionChannel[];
}) {
  const router = useRouter();
  const [view, setView] = React.useState<"table" | "board">("table");
  const [statusF, setStatusF] = React.useState("all");
  const [priorityF, setPriorityF] = React.useState("all");
  const [kindF, setKindF] = React.useState("all");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editRow, setEditRow] = React.useState<BusinessDistributionChannel | null>(null);
  const [createKind, setCreateKind] =
    React.useState<BusinessDistributionChannelKind>("landing_page");

  const filtered = React.useMemo(() => {
    return channels.filter((c) => {
      if (statusF !== "all" && c.status !== statusF) return false;
      if (priorityF !== "all" && c.priority !== priorityF) return false;
      if (kindF !== "all" && c.channel_kind !== kindF) return false;
      return true;
    });
  }, [channels, statusF, priorityF, kindF]);

  async function refresh() {
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Select value={statusF} onValueChange={(v) => setStatusF(v ?? "all")}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s.replace("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priorityF} onValueChange={(v) => setPriorityF(v ?? "all")}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              {PRIORITIES.map((p) => (
                <SelectItem key={p} value={p}>
                  {p}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={kindF} onValueChange={(v) => setKindF(v ?? "all")}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Channel" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All channels</SelectItem>
              {KINDS.map((k) => (
                <SelectItem key={k} value={k}>
                  {k.replace("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-lg border border-[var(--growth-surface-border)] p-0.5">
            <Button
              type="button"
              size="sm"
              variant={view === "table" ? "secondary" : "ghost"}
              className="gap-1"
              onClick={() => setView("table")}
            >
              <Table2 className="size-3.5" /> Table
            </Button>
            <Button
              type="button"
              size="sm"
              variant={view === "board" ? "secondary" : "ghost"}
              className="gap-1"
              onClick={() => setView("board")}
            >
              <LayoutGrid className="size-3.5" /> Board
            </Button>
          </div>
          <Button size="sm" className="gap-1" onClick={() => setCreateOpen(true)}>
            <Plus className="size-3.5" /> Add channel
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="growth-os-root border-dashed border-[var(--growth-surface-border)] bg-transparent">
          <CardContent className="py-10 text-center text-sm text-[var(--growth-ink-muted)]">
            No distribution rows yet.{" "}
            <button
              type="button"
              className="font-medium text-teal-700 underline-offset-2 hover:underline dark:text-teal-400"
              onClick={() => setCreateOpen(true)}
            >
              Add a channel
            </button>{" "}
            for SEO, partnerships, outbound, ads, community, and launch.
          </CardContent>
        </Card>
      ) : view === "board" ? (
        <BusinessBuildKanban
          items={toRows(filtered)}
          onReorder={async (updates) => {
            await actionReorderDistributionChannels(updates);
            await refresh();
          }}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--growth-surface-border)]">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">Channel</th>
                <th className="px-3 py-2 font-medium">Strategy</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Priority</th>
                <th className="px-3 py-2 font-medium">%</th>
                <th className="px-3 py-2 font-medium">Metric</th>
                <th className="w-24 px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-[var(--growth-surface-border)] last:border-0 hover:bg-muted/30"
                >
                  <td className="px-3 py-2 font-medium text-[var(--growth-ink)]">
                    <div>{c.channel_label?.trim() || c.channel_kind.replace("_", " ")}</div>
                    <div className="text-[11px] capitalize text-muted-foreground">
                      {c.channel_kind.replace("_", " ")}
                    </div>
                  </td>
                  <td className="max-w-[200px] truncate px-3 py-2 text-xs text-muted-foreground">
                    {c.strategy ?? "—"}
                  </td>
                  <td className="px-3 py-2">
                    <TaskStatusBadge status={c.status} />
                  </td>
                  <td className="px-3 py-2">
                    <PriorityBadge priority={c.priority} />
                  </td>
                  <td className="w-28 px-3 py-2">
                    <ProgressBar value={c.completion_percent} />
                  </td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">
                    {c.metric_tracked ?? "—"}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Edit"
                        onClick={() => setEditRow(c)}
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        className="text-destructive"
                        aria-label="Delete"
                        onClick={async () => {
                          if (!confirm("Delete this channel row?")) return;
                          try {
                            await actionDeleteDistributionChannel(c.id);
                            toast.success("Deleted");
                            await refresh();
                          } catch {
                            toast.error("Delete failed");
                          }
                        }}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>New distribution channel</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-3"
            action={async (fd) => {
              fd.set("channel_kind", createKind);
              try {
                await actionCreateDistributionChannel(fd);
                toast.success("Added");
                setCreateOpen(false);
                await refresh();
              } catch {
                toast.error("Could not add");
              }
            }}
          >
            <Label>Channel type</Label>
            <Select
              value={createKind}
              onValueChange={(v) => {
                if (v) setCreateKind(v as BusinessDistributionChannelKind);
              }}
            >
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {KINDS.map((k) => (
                  <SelectItem key={k} value={k}>
                    {k.replace("_", " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Label htmlFor="dc-label">Display label</Label>
            <Input id="dc-label" name="channel_label" placeholder="e.g. Caregiver LinkedIn outbound" />
            <Label>Quick label</Label>
            <Select
              onValueChange={(v) => {
                const el = document.getElementById("dc-label") as HTMLInputElement | null;
                if (el) el.value = String(v ?? "");
              }}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Presets…" />
              </SelectTrigger>
              <SelectContent>
                {DISTRIBUTION_CHANNEL_LABEL_PRESETS.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Label htmlFor="dc-strat">Strategy</Label>
            <Textarea id="dc-strat" name="strategy" rows={2} />
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label>Status</Label>
                <NativeSelect name="status" options={STATUSES} defaultValue="not_started" />
              </div>
              <div>
                <Label>Priority</Label>
                <NativeSelect name="priority" options={PRIORITIES} defaultValue="medium" />
              </div>
            </div>
            <Label htmlFor="dc-aud">Target audience</Label>
            <Input id="dc-aud" name="target_audience" />
            <Label htmlFor="dc-hyp">Experiment hypothesis</Label>
            <Textarea id="dc-hyp" name="experiment_hypothesis" rows={2} />
            <Label htmlFor="dc-met">Metric tracked</Label>
            <Input id="dc-met" name="metric_tracked" placeholder="e.g. Reply rate" />
            <Label htmlFor="dc-res">Current result</Label>
            <Input id="dc-res" name="current_result" />
            <Label htmlFor="dc-next">Next action</Label>
            <Input id="dc-next" name="next_action" />
            <Label htmlFor="dc-notes">Notes</Label>
            <Textarea id="dc-notes" name="notes" rows={2} />
            <Label htmlFor="dc-pct">Completion %</Label>
            <Input id="dc-pct" name="completion_percent" type="number" min={0} max={100} defaultValue={0} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {editRow ? (
        <DistEditDialog
          row={editRow}
          onClose={() => setEditRow(null)}
          onSave={async (patch) => {
            await actionUpdateDistributionChannel(editRow.id, patch);
            toast.success("Saved");
            setEditRow(null);
            await refresh();
          }}
        />
      ) : null}
    </div>
  );
}

function DistEditDialog({
  row,
  onClose,
  onSave,
}: {
  row: BusinessDistributionChannel;
  onClose: () => void;
  onSave: (patch: Record<string, unknown>) => Promise<void>;
}) {
  const [status, setStatus] = React.useState(row.status);
  const [priority, setPriority] = React.useState(row.priority);
  const [kind, setKind] = React.useState(row.channel_kind);
  const [completion, setCompletion] = React.useState(String(row.completion_percent));

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit distribution row</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            try {
              await onSave({
                channel_kind: kind,
                channel_label: String(fd.get("channel_label") ?? "").trim() || null,
                strategy: String(fd.get("strategy") ?? "").trim() || null,
                status,
                priority,
                target_audience: String(fd.get("target_audience") ?? "").trim() || null,
                experiment_hypothesis: String(fd.get("experiment_hypothesis") ?? "").trim() || null,
                metric_tracked: String(fd.get("metric_tracked") ?? "").trim() || null,
                current_result: String(fd.get("current_result") ?? "").trim() || null,
                next_action: String(fd.get("next_action") ?? "").trim() || null,
                notes: String(fd.get("notes") ?? "").trim() || null,
                completion_percent: Math.min(100, Math.max(0, Number(completion) || 0)),
              });
            } catch {
              toast.error("Save failed");
            }
          }}
        >
          <Label>Channel type</Label>
          <Select
            value={kind}
            onValueChange={(v) => {
              if (v) setKind(v as BusinessDistributionChannelKind);
            }}
          >
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {KINDS.map((k) => (
                <SelectItem key={k} value={k}>
                  {k.replace("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Label htmlFor="ed-label">Display label</Label>
          <Input id="ed-label" name="channel_label" defaultValue={row.channel_label ?? ""} />
          <Label htmlFor="ed-strat">Strategy</Label>
          <Textarea id="ed-strat" name="strategy" rows={2} defaultValue={row.strategy ?? ""} />
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) => {
                  if (v) setStatus(v as BusinessTaskStatus);
                }}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s.replace("_", " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Priority</Label>
              <Select
                value={priority}
                onValueChange={(v) => {
                  if (v) setPriority(v as BusinessPriority);
                }}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <Label htmlFor="ed-aud">Target audience</Label>
          <Input id="ed-aud" name="target_audience" defaultValue={row.target_audience ?? ""} />
          <Label htmlFor="ed-hyp">Hypothesis</Label>
          <Textarea
            id="ed-hyp"
            name="experiment_hypothesis"
            rows={2}
            defaultValue={row.experiment_hypothesis ?? ""}
          />
          <Label htmlFor="ed-met">Metric</Label>
          <Input id="ed-met" name="metric_tracked" defaultValue={row.metric_tracked ?? ""} />
          <Label htmlFor="ed-res">Current result</Label>
          <Input id="ed-res" name="current_result" defaultValue={row.current_result ?? ""} />
          <Label htmlFor="ed-next">Next action</Label>
          <Input id="ed-next" name="next_action" defaultValue={row.next_action ?? ""} />
          <Label htmlFor="ed-notes">Notes</Label>
          <Textarea id="ed-notes" name="notes" rows={2} defaultValue={row.notes ?? ""} />
          <Label htmlFor="ed-pct">Completion %</Label>
          <Input
            id="ed-pct"
            value={completion}
            onChange={(e) => setCompletion(e.target.value)}
            type="number"
            min={0}
            max={100}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

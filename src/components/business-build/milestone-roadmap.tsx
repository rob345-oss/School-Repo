"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  actionCreateMilestone,
  actionDeleteMilestone,
  actionUpdateMilestone,
} from "@/app/(app)/growth/business-build/actions";
import { ProgressBar } from "@/components/business-build/progress-bar";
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
import type {
  BusinessBuildMilestone,
  BusinessMilestoneStatus,
  BusinessMilestoneType,
} from "@/types/business-build";

const TYPES: BusinessMilestoneType[] = [
  "product",
  "distribution",
  "revenue",
  "operations",
];

const MSTATUSES: BusinessMilestoneStatus[] = [
  "not_started",
  "in_progress",
  "done",
  "skipped",
];

export function MilestoneRoadmap({
  milestones,
}: {
  milestones: BusinessBuildMilestone[];
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [edit, setEdit] = React.useState<BusinessBuildMilestone | null>(null);

  async function refresh() {
    router.refresh();
  }

  const sorted = React.useMemo(
    () =>
      [...milestones].sort((a, b) => {
        if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
        if (!a.due_date || !b.due_date) return 0;
        return a.due_date.localeCompare(b.due_date);
      }),
    [milestones],
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" className="gap-1" onClick={() => setOpen(true)}>
          <Plus className="size-3.5" /> Add milestone
        </Button>
      </div>

      {sorted.length === 0 ? (
        <Card className="growth-os-root border-dashed border-[var(--growth-surface-border)]">
          <CardContent className="py-10 text-center text-sm text-[var(--growth-ink-muted)]">
            Map your journey: validate problem, ship MVP, first users, first revenue. Add milestones
            that match your actual business plan.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {sorted.map((m) => (
            <Card
              key={m.id}
              className="growth-os-root border-[var(--growth-surface-border)] bg-[var(--growth-surface)]"
            >
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-[var(--growth-ink)]">{m.title}</h3>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">
                      {m.milestone_type}
                    </span>
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium uppercase text-muted-foreground">
                      {m.status.replace("_", " ")}
                    </span>
                  </div>
                  {m.description ? (
                    <p className="text-sm text-[var(--growth-ink-muted)]">{m.description}</p>
                  ) : null}
                  {m.success_criteria ? (
                    <p className="text-xs text-muted-foreground">
                      <span className="font-semibold">Success: </span>
                      {m.success_criteria}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                    {m.due_date ? <span>Due {m.due_date}</span> : null}
                  </div>
                  <ProgressBar value={m.completion_percent} />
                </div>
                <div className="flex gap-1 self-end sm:self-start">
                  <Button size="icon-sm" variant="ghost" aria-label="Edit" onClick={() => setEdit(m)}>
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    className="text-destructive"
                    aria-label="Delete"
                    onClick={async () => {
                      if (!confirm("Delete milestone?")) return;
                      try {
                        await actionDeleteMilestone(m.id);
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

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New milestone</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-3"
            action={async (fd) => {
              try {
                await actionCreateMilestone(fd);
                toast.success("Created");
                setOpen(false);
                await refresh();
              } catch {
                toast.error("Failed");
              }
            }}
          >
            <Label htmlFor="ms-title">Title *</Label>
            <Input id="ms-title" name="title" required />
            <Label htmlFor="ms-desc">Description</Label>
            <Textarea id="ms-desc" name="description" rows={2} />
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label>Type</Label>
                <select
                  name="milestone_type"
                  defaultValue="product"
                  className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Status</Label>
                <select
                  name="status"
                  defaultValue="not_started"
                  className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                >
                  {MSTATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <Label htmlFor="ms-due">Due date</Label>
            <Input id="ms-due" name="due_date" type="date" />
            <Label htmlFor="ms-pct">Completion %</Label>
            <Input id="ms-pct" name="completion_percent" type="number" min={0} max={100} defaultValue={0} />
            <Label htmlFor="ms-ok">Success criteria</Label>
            <Textarea id="ms-ok" name="success_criteria" rows={2} />
            <input type="hidden" name="sort_order" value={milestones.length} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {edit ? (
        <Dialog open onOpenChange={(o) => !o && setEdit(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit milestone</DialogTitle>
            </DialogHeader>
            <MilestoneEditForm
              m={edit}
              onSave={async (patch) => {
                await actionUpdateMilestone(edit.id, patch);
                toast.success("Saved");
                setEdit(null);
                await refresh();
              }}
              onCancel={() => setEdit(null)}
            />
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}

function MilestoneEditForm({
  m,
  onSave,
  onCancel,
}: {
  m: BusinessBuildMilestone;
  onSave: (p: Record<string, unknown>) => Promise<void>;
  onCancel: () => void;
}) {
  const [type, setType] = React.useState(m.milestone_type);
  const [status, setStatus] = React.useState(m.status);
  const [pct, setPct] = React.useState(String(m.completion_percent));

  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        try {
          await onSave({
            title: String(fd.get("title") ?? "").trim(),
            description: String(fd.get("description") ?? "").trim() || null,
            milestone_type: type,
            status,
            due_date: String(fd.get("due_date") ?? "").trim() || null,
            completion_percent: Math.min(100, Math.max(0, Number(pct) || 0)),
            success_criteria: String(fd.get("success_criteria") ?? "").trim() || null,
            sort_order: Number(fd.get("sort_order") ?? m.sort_order),
          });
        } catch {
          toast.error("Save failed");
        }
      }}
    >
      <Label htmlFor="em-title">Title *</Label>
      <Input id="em-title" name="title" required defaultValue={m.title} />
      <Label htmlFor="em-desc">Description</Label>
      <Textarea id="em-desc" name="description" rows={2} defaultValue={m.description ?? ""} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label>Type</Label>
          <Select
            value={type}
            onValueChange={(v) => {
              if (v) setType(v as BusinessMilestoneType);
            }}
          >
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Status</Label>
          <Select
            value={status}
            onValueChange={(v) => {
              if (v) setStatus(v as BusinessMilestoneStatus);
            }}
          >
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MSTATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s.replace("_", " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <Label htmlFor="em-due">Due date</Label>
      <Input id="em-due" name="due_date" type="date" defaultValue={m.due_date ?? ""} />
      <Label htmlFor="em-pct">Completion %</Label>
      <Input
        id="em-pct"
        value={pct}
        onChange={(e) => setPct(e.target.value)}
        type="number"
        min={0}
        max={100}
      />
      <Label htmlFor="em-sort">Sort order</Label>
      <Input id="em-sort" name="sort_order" type="number" defaultValue={m.sort_order} />
      <Label htmlFor="em-ok">Success criteria</Label>
      <Textarea id="em-ok" name="success_criteria" rows={2} defaultValue={m.success_criteria ?? ""} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </DialogFooter>
    </form>
  );
}

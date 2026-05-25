"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, LayoutGrid, Table2 } from "lucide-react";
import { toast } from "sonner";

import {
  actionCreateProductTask,
  actionDeleteProductTask,
  actionReorderProductTasks,
  actionUpdateProductTask,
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
import { PRODUCT_CATEGORY_PRESETS } from "@/lib/business-build/presets";
import type {
  BusinessBuildTask,
  BusinessPriority,
  BusinessProductTaskCategory,
  BusinessTaskStatus,
} from "@/types/business-build";

const CATEGORIES: BusinessProductTaskCategory[] = [
  "feature",
  "module",
  "backend_system",
  "frontend_page",
  "database",
  "auth_security",
  "payments",
  "ai_automation",
  "testing",
  "deployment",
  "user_feedback",
  "tech_debt",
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

function toKanbanRows(tasks: BusinessBuildTask[]): KanbanRow[] {
  return tasks.map((t) => ({
    id: t.id,
    status: t.status,
    kanban_order: t.kanban_order,
    title: t.name,
    subtitle: t.description,
    priority: t.priority,
  }));
}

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

export function ProductBuildTracker({ tasks }: { tasks: BusinessBuildTask[] }) {
  const router = useRouter();
  const [view, setView] = React.useState<"table" | "board">("table");
  const [statusF, setStatusF] = React.useState("all");
  const [priorityF, setPriorityF] = React.useState("all");
  const [categoryF, setCategoryF] = React.useState("all");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTask, setEditTask] = React.useState<BusinessBuildTask | null>(null);
  const [createCategory, setCreateCategory] =
    React.useState<BusinessProductTaskCategory>("feature");

  const filtered = React.useMemo(() => {
    return tasks.filter((t) => {
      if (statusF !== "all" && t.status !== statusF) return false;
      if (priorityF !== "all" && t.priority !== priorityF) return false;
      if (categoryF !== "all" && t.category !== categoryF) return false;
      return true;
    });
  }, [tasks, statusF, priorityF, categoryF]);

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
          <Select value={categoryF} onValueChange={(v) => setCategoryF(v ?? "all")}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c.replace("_", " ")}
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
            <Plus className="size-3.5" /> Add task
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="growth-os-root border-dashed border-[var(--growth-surface-border)] bg-transparent">
          <CardContent className="py-10 text-center text-sm text-[var(--growth-ink-muted)]">
            No product tasks match filters.{" "}
            <button
              type="button"
              className="font-medium text-teal-700 underline-offset-2 hover:underline dark:text-teal-400"
              onClick={() => setCreateOpen(true)}
            >
              Create your first build task
            </button>{" "}
            to track engineering, design, infra, and launch work.
          </CardContent>
        </Card>
      ) : view === "board" ? (
        <BusinessBuildKanban
          items={toKanbanRows(filtered)}
          onReorder={async (updates) => {
            await actionReorderProductTasks(updates);
            await refresh();
          }}
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--growth-surface-border)]">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2 font-medium">Name</th>
                <th className="px-3 py-2 font-medium">Category</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Priority</th>
                <th className="px-3 py-2 font-medium">%</th>
                <th className="px-3 py-2 font-medium">Target</th>
                <th className="w-24 px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-[var(--growth-surface-border)] last:border-0 hover:bg-muted/30"
                >
                  <td className="px-3 py-2 font-medium text-[var(--growth-ink)]">
                    <div>{t.name}</div>
                    {t.blocker_notes && t.status === "blocked" ? (
                      <div className="mt-0.5 text-[11px] text-amber-700 dark:text-amber-300">
                        {t.blocker_notes}
                      </div>
                    ) : null}
                  </td>
                  <td className="px-3 py-2 text-xs capitalize text-muted-foreground">
                    {t.category.replace("_", " ")}
                  </td>
                  <td className="px-3 py-2">
                    <TaskStatusBadge status={t.status} />
                  </td>
                  <td className="px-3 py-2">
                    <PriorityBadge priority={t.priority} />
                  </td>
                  <td className="w-28 px-3 py-2">
                    <ProgressBar value={t.completion_percent} />
                  </td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">
                    {t.target_date ?? "—"}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label="Edit"
                        onClick={() => setEditTask(t)}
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
                          if (!confirm("Delete this task?")) return;
                          try {
                            await actionDeleteProductTask(t.id);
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
            <DialogTitle>New product build task</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-3"
            action={async (fd) => {
              fd.set("category", createCategory);
              try {
                await actionCreateProductTask(fd);
                toast.success("Task created");
                setCreateOpen(false);
                await refresh();
              } catch {
                toast.error("Could not create task");
              }
            }}
          >
            <Label htmlFor="pt-name" className="text-xs font-medium">
              Name *
            </Label>
            <Input id="pt-name" name="name" required placeholder="e.g. Auth hardening" />
            <Label htmlFor="pt-desc" className="text-xs font-medium">
              Description
            </Label>
            <Textarea id="pt-desc" name="description" rows={3} />
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label>Category</Label>
                <Select
                  value={createCategory}
                  onValueChange={(v) => {
                    if (v) setCreateCategory(v as BusinessProductTaskCategory);
                  }}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c.replace("_", " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Quick label</Label>
                <Select
                  onValueChange={(v) => {
                    const el = document.getElementById("pt-name") as HTMLInputElement | null;
                    if (el) el.value = String(v ?? "");
                  }}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Presets…" />
                  </SelectTrigger>
                  <SelectContent>
                    {PRODUCT_CATEGORY_PRESETS.map((p) => (
                      <SelectItem key={p} value={p}>
                        {p}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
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
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="pt-owner">Owner</Label>
                <Input id="pt-owner" name="owner" className="mt-1" placeholder="You" />
              </div>
              <div>
                <Label htmlFor="pt-pct">Completion %</Label>
                <Input
                  id="pt-pct"
                  name="completion_percent"
                  type="number"
                  min={0}
                  max={100}
                  defaultValue={0}
                  className="mt-1"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="pt-start">Start</Label>
                <Input id="pt-start" name="start_date" type="date" className="mt-1" />
              </div>
              <div>
                <Label htmlFor="pt-target">Target</Label>
                <Input id="pt-target" name="target_date" type="date" className="mt-1" />
              </div>
            </div>
            <Label htmlFor="pt-notes" className="text-xs font-medium">
              Notes
            </Label>
            <Textarea id="pt-notes" name="notes" rows={2} />
            <Label htmlFor="pt-bn" className="text-xs font-medium">
              Blocker notes
            </Label>
            <Textarea id="pt-bn" name="blocker_notes" rows={2} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {editTask ? (
        <ProductTaskEditDialog
          task={editTask}
          onClose={() => setEditTask(null)}
          onSave={async (patch) => {
            await actionUpdateProductTask(editTask.id, patch);
            toast.success("Saved");
            setEditTask(null);
            await refresh();
          }}
        />
      ) : null}
    </div>
  );
}

function ProductTaskEditDialog({
  task,
  onClose,
  onSave,
}: {
  task: BusinessBuildTask;
  onClose: () => void;
  onSave: (patch: Record<string, unknown>) => Promise<void>;
}) {
  const [status, setStatus] = React.useState(task.status);
  const [priority, setPriority] = React.useState(task.priority);
  const [category, setCategory] = React.useState(task.category);
  const [completion, setCompletion] = React.useState(String(task.completion_percent));

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit task</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            try {
              await onSave({
                name: String(fd.get("name") ?? "").trim(),
                description: String(fd.get("description") ?? "").trim() || null,
                category,
                status,
                priority,
                owner: String(fd.get("owner") ?? "").trim() || null,
                start_date: String(fd.get("start_date") ?? "").trim() || null,
                target_date: String(fd.get("target_date") ?? "").trim() || null,
                completion_percent: Math.min(100, Math.max(0, Number(completion) || 0)),
                notes: String(fd.get("notes") ?? "").trim() || null,
                blocker_notes: String(fd.get("blocker_notes") ?? "").trim() || null,
              });
            } catch {
              toast.error("Save failed");
            }
          }}
        >
          <Label htmlFor="et-name" className="text-xs font-medium">
            Name *
          </Label>
          <Input id="et-name" name="name" required defaultValue={task.name} />
          <Label htmlFor="et-desc" className="text-xs font-medium">
            Description
          </Label>
          <Textarea id="et-desc" name="description" rows={3} defaultValue={task.description ?? ""} />
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <Label>Category</Label>
              <Select
                value={category}
                onValueChange={(v) => {
                  if (v) setCategory(v as BusinessProductTaskCategory);
                }}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c.replace("_", " ")}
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
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="et-owner">Owner</Label>
              <Input id="et-owner" name="owner" defaultValue={task.owner ?? ""} className="mt-1" />
            </div>
            <div>
              <Label htmlFor="et-pct">Completion %</Label>
              <Input
                id="et-pct"
                value={completion}
                onChange={(e) => setCompletion(e.target.value)}
                type="number"
                min={0}
                max={100}
                className="mt-1"
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="et-start">Start</Label>
              <Input
                id="et-start"
                name="start_date"
                type="date"
                defaultValue={task.start_date ?? ""}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="et-target">Target</Label>
              <Input
                id="et-target"
                name="target_date"
                type="date"
                defaultValue={task.target_date ?? ""}
                className="mt-1"
              />
            </div>
          </div>
          <Label htmlFor="et-notes" className="text-xs font-medium">
            Notes
          </Label>
          <Textarea id="et-notes" name="notes" rows={2} defaultValue={task.notes ?? ""} />
          <Label htmlFor="et-bn" className="text-xs font-medium">
            Blocker notes
          </Label>
          <Textarea id="et-bn" name="blocker_notes" rows={2} defaultValue={task.blocker_notes ?? ""} />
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

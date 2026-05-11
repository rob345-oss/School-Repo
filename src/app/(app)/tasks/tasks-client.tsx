"use client";

import * as React from "react";
import { format, isPast, isToday } from "date-fns";
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { useDroppable, useDraggable } from "@dnd-kit/core";
import {
  Plus,
  ListTodo,
  CalendarDays,
  Layers,
  Sparkles,
  CheckCircle2,
  Circle,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import { ClassDot } from "@/components/app/colored-badge";
import { ClassPicker } from "@/components/app/class-picker";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { priorityScore } from "@/lib/priority-score";
import { cn } from "@/lib/utils";

import {
  breakdownTask,
  createTask,
  deleteTask,
  updateTask,
  updateTaskStatus,
} from "@/app/actions";

type Task = {
  id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  priority: "low" | "medium" | "high" | "urgent";
  status: "not_started" | "in_progress" | "waiting" | "done";
  class_id: string | null;
  parent_task_id: string | null;
};

const STATUSES: { id: Task["status"]; label: string }[] = [
  { id: "not_started", label: "Not started" },
  { id: "in_progress", label: "In progress" },
  { id: "waiting", label: "Waiting" },
  { id: "done", label: "Done" },
];

export function TasksClient({
  initialTasks,
  classes,
}: {
  initialTasks: Task[];
  classes: { id: string; name: string; color: string | null }[];
}) {
  const [tasks, setTasks] = React.useState<Task[]>(initialTasks);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [breakdownTaskId, setBreakdownTaskId] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const classMap = new Map(classes.map((c) => [c.id, c]));

  const tasksByStatus = React.useMemo(() => {
    const buckets: Record<Task["status"], Task[]> = {
      not_started: [],
      in_progress: [],
      waiting: [],
      done: [],
    };
    for (const t of tasks) buckets[t.status].push(t);
    return buckets;
  }, [tasks]);

  const overdue = tasks.filter((t) => t.status !== "done" && t.due_date && isPast(new Date(t.due_date)) && !isToday(new Date(t.due_date)));
  const todayList = tasks.filter((t) => t.status !== "done" && t.due_date && isToday(new Date(t.due_date)));

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const [activeDrag, setActiveDrag] = React.useState<Task | null>(null);

  async function onDragEnd(e: DragEndEvent) {
    setActiveDrag(null);
    const { active, over } = e;
    if (!over) return;
    const newStatus = over.id as Task["status"];
    const id = active.id as string;
    const t = tasks.find((x) => x.id === id);
    if (!t || t.status === newStatus) return;
    setTasks((prev) =>
      prev.map((x) => (x.id === id ? { ...x, status: newStatus } : x))
    );
    try {
      await updateTaskStatus(id, newStatus);
      toast.success("Task updated");
    } catch {
      toast.error("Could not update");
    }
  }

  return (
    <div>
      <PageHeader
        title="Tasks"
        description="Homework, projects, applications, and chores."
        actions={
          <Button size="sm" className="gap-2" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" /> New task
          </Button>
        }
      />

      <Tabs defaultValue="kanban">
        <TabsList>
          <TabsTrigger value="kanban">Kanban</TabsTrigger>
          <TabsTrigger value="list">List</TabsTrigger>
          <TabsTrigger value="daily">Today</TabsTrigger>
        </TabsList>

        <TabsContent value="kanban" className="mt-4">
          {tasks.length === 0 ? (
            <EmptyState
              icon={ListTodo}
              title="No tasks yet"
              description="Create your first task to start tracking work."
              action={
                <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-2">
                  <Plus className="size-4" /> New task
                </Button>
              }
            />
          ) : (
            <DndContext
              sensors={sensors}
              onDragStart={(e) =>
                setActiveDrag(tasks.find((t) => t.id === e.active.id) ?? null)
              }
              onDragEnd={onDragEnd}
              onDragCancel={() => setActiveDrag(null)}
            >
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                {STATUSES.map((s) => (
                  <KanbanColumn
                    key={s.id}
                    id={s.id}
                    label={s.label}
                    tasks={tasksByStatus[s.id]}
                    classMap={classMap}
                    onBreakdown={setBreakdownTaskId}
                    onDelete={setConfirmDeleteId}
                  />
                ))}
              </div>
              <DragOverlay>
                {activeDrag ? (
                  <TaskCard
                    task={activeDrag}
                    cls={classMap.get(activeDrag.class_id ?? "")}
                  />
                ) : null}
              </DragOverlay>
            </DndContext>
          )}
        </TabsContent>

        <TabsContent value="list" className="mt-4 space-y-2">
          {tasks.length === 0 ? (
            <EmptyState icon={ListTodo} title="No tasks yet" />
          ) : (
            tasks
              .slice()
              .sort(
                (a, b) =>
                  priorityScore(b.priority, b.due_date) -
                  priorityScore(a.priority, a.due_date)
              )
              .map((t) => (
                <TaskRow
                  key={t.id}
                  task={t}
                  cls={classMap.get(t.class_id ?? "")}
                  onBreakdown={setBreakdownTaskId}
                  onDelete={setConfirmDeleteId}
                />
              ))
          )}
        </TabsContent>

        <TabsContent value="daily" className="mt-4 space-y-3">
          {overdue.length > 0 ? (
            <div>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold text-destructive">
                <AlertCircle className="size-4" /> Overdue ({overdue.length})
              </h3>
              <div className="space-y-2">
                {overdue.map((t) => (
                  <TaskRow
                    key={t.id}
                    task={t}
                    cls={classMap.get(t.class_id ?? "")}
                    onBreakdown={setBreakdownTaskId}
                    onDelete={setConfirmDeleteId}
                  />
                ))}
              </div>
            </div>
          ) : null}
          <div>
            <h3 className="mb-2 text-sm font-semibold">Today</h3>
            {todayList.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="Nothing due today"
                description="Take a focused study block, or breakdown a big task."
              />
            ) : (
              <div className="space-y-2">
                {todayList.map((t) => (
                  <TaskRow
                    key={t.id}
                    task={t}
                    cls={classMap.get(t.class_id ?? "")}
                    onBreakdown={setBreakdownTaskId}
                    onDelete={setConfirmDeleteId}
                  />
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <CreateTaskDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        classes={classes}
      />
      <BreakdownDialog
        taskId={breakdownTaskId}
        onClose={() => setBreakdownTaskId(null)}
      />
      <ConfirmDialog
        open={!!confirmDeleteId}
        onOpenChange={(v) => !v && setConfirmDeleteId(null)}
        title="Delete task?"
        description="This will permanently remove the task and any subtasks."
        onConfirm={async () => {
          if (!confirmDeleteId) return;
          await deleteTask(confirmDeleteId);
          setTasks((prev) => prev.filter((t) => t.id !== confirmDeleteId));
          toast.success("Task deleted");
        }}
      />
    </div>
  );
}

function KanbanColumn({
  id,
  label,
  tasks,
  classMap,
  onBreakdown,
  onDelete,
}: {
  id: Task["status"];
  label: string;
  tasks: Task[];
  classMap: Map<string, { id: string; name: string; color: string | null }>;
  onBreakdown: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex h-full flex-col rounded-2xl border bg-muted/40 p-3 transition-colors",
        isOver && "bg-primary/5"
      )}
    >
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-semibold">{label}</span>
        <Badge variant="secondary" className="text-[10px]">
          {tasks.length}
        </Badge>
      </div>
      <div className="flex flex-col gap-2">
        {tasks.map((t) => (
          <DraggableCard
            key={t.id}
            task={t}
            cls={classMap.get(t.class_id ?? "")}
            onBreakdown={onBreakdown}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}

function DraggableCard({
  task,
  cls,
  onBreakdown,
  onDelete,
}: {
  task: Task;
  cls?: { id: string; name: string; color: string | null };
  onBreakdown: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });
  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(isDragging && "opacity-50")}
      {...listeners}
      {...attributes}
    >
      <TaskCard task={task} cls={cls} onBreakdown={onBreakdown} onDelete={onDelete} />
    </div>
  );
}

function TaskCard({
  task,
  cls,
  onBreakdown,
  onDelete,
}: {
  task: Task;
  cls?: { id: string; name: string; color: string | null };
  onBreakdown?: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  return (
    <Card className="cursor-grab">
      <CardContent className="space-y-2 py-3">
        <div className="flex items-start gap-2">
          <span className="text-sm font-medium">{task.title}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {cls ? (
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <ClassDot color={cls.color} />
              {cls.name}
            </span>
          ) : null}
          <Badge variant="outline" className="text-[10px] uppercase">
            {task.priority}
          </Badge>
          {task.due_date ? (
            <span
              className={cn(
                "text-xs",
                isPast(new Date(task.due_date)) && task.status !== "done"
                  ? "text-destructive"
                  : "text-muted-foreground"
              )}
            >
              {format(new Date(task.due_date), "MMM d")}
            </span>
          ) : null}
          <div className="ml-auto flex gap-1">
            {onBreakdown ? (
              <Button
                size="icon-xs"
                variant="ghost"
                title="Break down"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onBreakdown(task.id);
                }}
              >
                <Layers className="size-3.5" />
              </Button>
            ) : null}
            {onDelete ? (
              <Button
                size="icon-xs"
                variant="ghost"
                title="Delete"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onDelete(task.id);
                }}
              >
                <Trash2 className="size-3.5" />
              </Button>
            ) : null}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TaskRow({
  task,
  cls,
  onBreakdown,
  onDelete,
}: {
  task: Task;
  cls?: { id: string; name: string; color: string | null };
  onBreakdown: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  const isDone = task.status === "done";
  return (
    <div
      id={task.id}
      className="flex items-center gap-3 rounded-xl border bg-background p-3"
    >
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() =>
          updateTaskStatus(task.id, isDone ? "not_started" : "done").then(() => {
            toast.success(isDone ? "Marked open" : "Marked done");
          })
        }
      >
        {isDone ? (
          <CheckCircle2 className="size-4 text-emerald-600" />
        ) : (
          <Circle className="size-4 text-muted-foreground" />
        )}
      </Button>
      <div className="min-w-0 flex-1">
        <div className={cn("text-sm font-medium", isDone && "line-through text-muted-foreground")}>{task.title}</div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {cls ? (
            <span className="inline-flex items-center gap-1">
              <ClassDot color={cls.color} />
              {cls.name}
            </span>
          ) : null}
          <span>{task.priority}</span>
          {task.due_date ? (
            <span
              className={cn(
                isPast(new Date(task.due_date)) && !isDone ? "text-destructive" : ""
              )}
            >
              · due {format(new Date(task.due_date), "MMM d")}
            </span>
          ) : null}
        </div>
      </div>
      <Button variant="ghost" size="icon-sm" onClick={() => onBreakdown(task.id)} title="Break down">
        <Layers className="size-4" />
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={() => onDelete(task.id)} title="Delete">
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
}

function CreateTaskDialog({
  open,
  onOpenChange,
  classes,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classes: { id: string; name: string; color: string | null }[];
}) {
  const [classId, setClassId] = React.useState<string | null>(null);
  const [priority, setPriority] = React.useState("medium");
  const [pending, setPending] = React.useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    if (classId) formData.set("class_id", classId);
    formData.set("priority", priority);
    try {
      await createTask(formData);
      toast.success("Task created");
      onOpenChange(false);
    } catch {
      toast.error("Could not create task");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New task</DialogTitle>
        </DialogHeader>
        <form action={onSubmit} className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" required placeholder="Lab report draft" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Class</Label>
              <ClassPicker value={classId} onChange={setClassId} classes={classes} />
            </div>
            <div className="grid gap-2">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => v && setPriority(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="due_date">Due date</Label>
            <Input id="due_date" name="due_date" type="datetime-local" />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Creating…" : "Create task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function BreakdownDialog({
  taskId,
  onClose,
}: {
  taskId: string | null;
  onClose: () => void;
}) {
  const [text, setText] = React.useState("");
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => {
    setText("");
  }, [taskId]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!taskId) return;
    setPending(true);
    try {
      await breakdownTask(
        taskId,
        text
          .split(/\n+/)
          .map((s) => s.trim())
          .filter(Boolean)
      );
      toast.success("Subtasks added");
      onClose();
    } catch {
      toast.error("Could not add subtasks");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={!!taskId} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Break down into subtasks</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-3">
          <Textarea
            rows={6}
            placeholder={"One subtask per line\nOutline\nDraft\nRevise\nProofread"}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Adding…" : "Add subtasks"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

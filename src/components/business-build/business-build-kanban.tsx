"use client";

import * as React from "react";
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  TASK_STATUS_ORDER,
  formatTaskStatus,
} from "@/lib/business-build/calculations";
import { PriorityBadge } from "@/components/business-build/priority-badge";
import type { BusinessPriority, BusinessTaskStatus } from "@/types/business-build";

export type KanbanRow = {
  id: string;
  status: BusinessTaskStatus;
  kanban_order: number;
  title: string;
  subtitle?: string | null;
  priority: BusinessPriority;
};

function packOrders(items: KanbanRow[], movedId: string, newStatus: BusinessTaskStatus): {
  id: string;
  status: BusinessTaskStatus;
  kanban_order: number;
}[] {
  const copy = items.map((i) => ({ ...i }));
  const row = copy.find((x) => x.id === movedId);
  if (!row) return [];
  row.status = newStatus;
  const updates: { id: string; status: BusinessTaskStatus; kanban_order: number }[] = [];
  for (const st of TASK_STATUS_ORDER) {
    const col = copy
      .filter((x) => x.status === st)
      .sort((a, b) => a.kanban_order - b.kanban_order || a.title.localeCompare(b.title));
    col.forEach((it, idx) => {
      updates.push({ id: it.id, status: st, kanban_order: idx });
    });
  }
  return updates;
}

function Column({
  status,
  rows,
}: {
  status: BusinessTaskStatus;
  rows: KanbanRow[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex min-h-[220px] flex-col rounded-xl border border-[var(--growth-surface-border)] bg-black/[0.02] p-2 dark:bg-white/[0.03]",
        isOver && "ring-2 ring-teal-500/40",
      )}
    >
      <div className="mb-2 flex items-center justify-between px-1">
        <span className="text-xs font-semibold text-[var(--growth-ink)]">
          {formatTaskStatus(status)}
        </span>
        <Badge variant="secondary" className="text-[10px]">
          {rows.length}
        </Badge>
      </div>
      <div className="flex flex-col gap-2">
        {rows.map((r) => (
          <KanbanCard key={r.id} row={r} />
        ))}
      </div>
    </div>
  );
}

function KanbanCard({ row }: { row: KanbanRow }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: row.id,
  });
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-lg border border-[var(--growth-surface-border)] bg-[var(--growth-surface)] p-2 shadow-sm",
        isDragging && "opacity-60",
      )}
      {...listeners}
      {...attributes}
    >
      <p className="text-xs font-semibold text-[var(--growth-ink)]">{row.title}</p>
      {row.subtitle ? (
        <p className="mt-0.5 line-clamp-2 text-[11px] text-[var(--growth-ink-muted)]">
          {row.subtitle}
        </p>
      ) : null}
      <div className="mt-2 flex flex-wrap gap-1">
        <PriorityBadge priority={row.priority} className="text-[10px]" />
      </div>
    </div>
  );
}

export function BusinessBuildKanban({
  items,
  onReorder,
}: {
  items: KanbanRow[];
  onReorder: (
    updates: { id: string; status: string; kanban_order: number }[],
  ) => Promise<void>;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );
  const [active, setActive] = React.useState<KanbanRow | null>(null);

  const byStatus = React.useMemo(() => {
    const m: Record<BusinessTaskStatus, KanbanRow[]> = {
      not_started: [],
      planning: [],
      in_progress: [],
      blocked: [],
      testing: [],
      shipped: [],
    };
    for (const it of items) {
      m[it.status].push(it);
    }
    for (const st of TASK_STATUS_ORDER) {
      m[st].sort((a, b) => a.kanban_order - b.kanban_order || a.title.localeCompare(b.title));
    }
    return m;
  }, [items]);

  async function onDragEnd(e: DragEndEvent) {
    setActive(null);
    const { active: a, over } = e;
    if (!over) return;
    const newStatus = over.id as BusinessTaskStatus;
    if (!TASK_STATUS_ORDER.includes(newStatus)) return;
    const id = String(a.id);
    const row = items.find((x) => x.id === id);
    if (!row || row.status === newStatus) return;
    const updates = packOrders(items, id, newStatus);
    try {
      await onReorder(updates);
      toast.success("Board updated");
    } catch {
      toast.error("Could not save board");
    }
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(ev) => setActive(items.find((x) => x.id === ev.active.id) ?? null)}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActive(null)}
    >
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {TASK_STATUS_ORDER.map((st) => (
          <Column key={st} status={st} rows={byStatus[st]} />
        ))}
      </div>
      <DragOverlay>
        {active ? (
          <div className="rounded-lg border bg-background p-2 shadow-lg">
            <p className="text-xs font-semibold">{active.title}</p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

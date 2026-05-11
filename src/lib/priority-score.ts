import type { TaskPriority } from "@/lib/types/database";

const weights: Record<TaskPriority, number> = {
  low: 1,
  medium: 2,
  high: 3,
  urgent: 4,
};

/**
 * Compute a priority score combining priority weight and due-date proximity.
 * Higher = more urgent. Overdue tasks score significantly higher.
 */
export function priorityScore(
  priority: TaskPriority | null | undefined,
  dueDate: string | Date | null | undefined,
  now: Date = new Date()
): number {
  const base = weights[priority ?? "medium"] ?? 2;
  if (!dueDate) return base;
  const due = typeof dueDate === "string" ? new Date(dueDate) : dueDate;
  const diffDays = (due.getTime() - now.getTime()) / 86_400_000;
  if (diffDays < 0) return base + 10 + Math.min(-diffDays, 10);
  return base + Math.max(0, 5 - diffDays / 7);
}

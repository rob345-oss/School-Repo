import { cn } from "@/lib/utils";

export function BudgetProgressBar({
  spent,
  target,
  className,
}: {
  spent: number;
  target: number;
  className?: string;
}) {
  const pct = target > 0 ? Math.min(100, Math.round((spent / target) * 100)) : 0;
  const over = target > 0 && spent > target;
  return (
    <div className={cn("w-full space-y-1.5", className)}>
      <div className="flex justify-between text-[11px] font-medium text-muted-foreground">
        <span>{pct}% used</span>
        <span className={cn(over && "text-destructive")}>
          {over ? "Over budget" : "On track"}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            "h-full rounded-full transition-all",
            over ? "bg-destructive" : "bg-indigo-500 dark:bg-indigo-400",
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

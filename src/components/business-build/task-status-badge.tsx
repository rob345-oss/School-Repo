import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatTaskStatus } from "@/lib/business-build/calculations";
import type { BusinessTaskStatus } from "@/types/business-build";

export function TaskStatusBadge({
  status,
  className,
}: {
  status: BusinessTaskStatus;
  className?: string;
}) {
  const variant =
    status === "shipped"
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
      : status === "blocked"
        ? "border-amber-500/50 bg-amber-500/15 text-amber-950 dark:text-amber-100"
        : status === "testing"
          ? "border-violet-500/40 bg-violet-500/10 text-violet-900 dark:text-violet-100"
          : status === "in_progress"
            ? "border-sky-500/40 bg-sky-500/10 text-sky-950 dark:text-sky-100"
            : "border-border bg-muted/60 text-muted-foreground";

  return (
    <Badge variant="outline" className={cn("font-medium", variant, className)}>
      {formatTaskStatus(status)}
    </Badge>
  );
}

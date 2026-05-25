import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatPriority } from "@/lib/business-build/calculations";
import type { BusinessPriority } from "@/types/business-build";

export function PriorityBadge({
  priority,
  className,
}: {
  priority: BusinessPriority;
  className?: string;
}) {
  const ring =
    priority === "critical"
      ? "border-red-500/60 bg-red-500/15 text-red-950 dark:text-red-100"
      : priority === "high"
        ? "border-orange-500/50 bg-orange-500/12 text-orange-950 dark:text-orange-100"
        : priority === "medium"
          ? "border-border bg-muted/70 text-foreground"
          : "border-border text-muted-foreground";

  return (
    <Badge variant="outline" className={cn("font-medium", ring, className)}>
      {formatPriority(priority)}
    </Badge>
  );
}

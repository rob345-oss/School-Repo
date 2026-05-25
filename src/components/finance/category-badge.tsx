import { cn } from "@/lib/utils";

export function CategoryBadge({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-[14rem] truncate rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-[11px] font-medium text-foreground",
        className,
      )}
    >
      {label}
    </span>
  );
}

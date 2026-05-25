import { cn } from "@/lib/utils";

export function ProgressBar({
  value,
  className,
  label,
}: {
  value: number;
  className?: string;
  label?: string;
}) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className={cn("space-y-1", className)}>
      {label ? (
        <div className="flex justify-between text-[11px] font-medium text-muted-foreground">
          <span>{label}</span>
          <span>{v}%</span>
        </div>
      ) : null}
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${v}%` }}
        />
      </div>
    </div>
  );
}

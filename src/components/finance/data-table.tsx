import { cn } from "@/lib/utils";

export function DataTable({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "finance-panel-surface overflow-hidden rounded-2xl",
        className,
      )}
    >
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

import { cn } from "@/lib/utils";

export function StatCard({
  title,
  children,
  hint,
  className,
}: {
  title: string;
  children: React.ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "finance-panel-surface rounded-2xl p-4 sm:p-5",
        className,
      )}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {title}
      </p>
      <div className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        {children}
      </div>
      {hint ? (
        <p className="mt-2 text-xs text-muted-foreground leading-relaxed">{hint}</p>
      ) : null}
    </div>
  );
}

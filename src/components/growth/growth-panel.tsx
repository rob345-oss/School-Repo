import { cn } from "@/lib/utils";

export function GrowthPanel({
  children,
  className,
  padding = "md",
}: {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
}) {
  const pad =
    padding === "none"
      ? ""
      : padding === "sm"
        ? "p-4 sm:p-5"
        : padding === "lg"
          ? "p-6 sm:p-8"
          : "p-5 sm:p-6";

  return (
    <div
      className={cn(
        "growth-panel-surface rounded-2xl sm:rounded-[1.35rem]",
        pad,
        className,
      )}
    >
      {children}
    </div>
  );
}

export function GrowthPanelTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        "text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--growth-ink-muted)]",
        className,
      )}
    >
      {children}
    </h2>
  );
}

import { cn } from "@/lib/utils";

import { GrowthPanel } from "./growth-panel";

export function GrowthStatGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-3 sm:grid-cols-3 sm:gap-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function GrowthStatCard({
  label,
  value,
  hint,
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <GrowthPanel padding="md" className={cn("text-center", className)}>
      <div className="growth-stat-value text-4xl font-semibold text-[var(--growth-ink)] md:text-[2.75rem]">
        {value}
      </div>
      <p className="mt-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--growth-ink-muted)]">
        {label}
      </p>
      {hint ? (
        <p className="mt-2 text-xs leading-snug text-[var(--growth-ink-muted)] opacity-90">
          {hint}
        </p>
      ) : null}
    </GrowthPanel>
  );
}

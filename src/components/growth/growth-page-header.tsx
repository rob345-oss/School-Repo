import { cn } from "@/lib/utils";

export function GrowthPageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between",
        className,
      )}
    >
      <div className="max-w-2xl space-y-3">
        {eyebrow ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--growth-ink-muted)]">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="growth-stat-value text-3xl font-semibold tracking-tight text-[var(--growth-ink)] md:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="text-[15px] leading-relaxed text-[var(--growth-ink-muted)] md:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </header>
  );
}

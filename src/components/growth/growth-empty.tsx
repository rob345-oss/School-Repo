import { cn } from "@/lib/utils";

export function GrowthEmpty({
  title,
  description,
  className,
}: {
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-dashed border-[var(--growth-surface-border)] bg-[var(--growth-surface)] px-6 py-14 text-center backdrop-blur-sm",
        className,
      )}
    >
      <p className="text-sm font-medium text-[var(--growth-ink)]">{title}</p>
      {description ? (
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--growth-ink-muted)]">
          {description}
        </p>
      ) : null}
    </div>
  );
}

import { GrowthPanel } from "@/components/growth/growth-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function GrowthBusinessLoading() {
  return (
    <div className="space-y-10">
      <header className="mb-10 flex flex-col gap-6 md:mb-12 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-3">
          <Skeleton className="h-3 w-24 rounded-full bg-[var(--growth-surface)]" />
          <Skeleton className="h-9 w-64 max-w-full rounded-lg bg-[var(--growth-surface)] md:h-10 md:w-80" />
          <Skeleton className="h-4 w-full max-w-xl rounded-md bg-[var(--growth-surface)]" />
          <Skeleton className="h-4 w-full max-w-lg rounded-md bg-[var(--growth-surface)]" />
        </div>
      </header>

      <GrowthPanel padding="md" className="space-y-4">
        <div className="mb-4">
          <Skeleton className="h-4 w-28 rounded-md bg-[var(--growth-surface)]" />
        </div>
        <Skeleton className="h-11 w-full rounded-xl bg-[var(--growth-surface)]" />
        <Skeleton className="h-16 w-full rounded-xl bg-[var(--growth-surface)]" />
        <Skeleton className="h-16 w-full rounded-xl bg-[var(--growth-surface)]" />
        <Skeleton className="h-16 w-full rounded-xl bg-[var(--growth-surface)]" />
        <Skeleton className="h-9 w-36 rounded-full bg-[var(--growth-surface)]" />
      </GrowthPanel>

      <div className="space-y-4">
        <GrowthPanel padding="md" className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <Skeleton className="h-7 w-48 max-w-full rounded-lg bg-[var(--growth-surface)]" />
            <div className="flex flex-wrap gap-1.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton
                  key={i}
                  className={cn(
                    "h-7 w-16 rounded-full bg-[var(--growth-surface)]",
                    i === 4 && "w-14",
                  )}
                />
              ))}
            </div>
          </div>
          <Skeleton className="h-5 w-20 rounded-full bg-[var(--growth-surface)]" />
          <Skeleton className="h-4 w-full max-w-xl rounded-md bg-[var(--growth-surface)]" />
          <Skeleton className="h-4 w-full max-w-lg rounded-md bg-[var(--growth-surface)]" />
        </GrowthPanel>
      </div>
    </div>
  );
}

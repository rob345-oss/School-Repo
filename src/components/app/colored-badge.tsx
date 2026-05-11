import { cn } from "@/lib/utils";

const colorMap: Record<string, string> = {
  red: "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30",
  amber: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30",
  emerald:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  blue: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
  violet:
    "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30",
  slate: "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/30",
};

export function ColoredBadge({
  children,
  color = "slate",
  className,
}: {
  children: React.ReactNode;
  color?: keyof typeof colorMap;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium",
        colorMap[color],
        className
      )}
    >
      {children}
    </span>
  );
}

export function ClassDot({ color, className }: { color?: string | null; className?: string }) {
  return (
    <span
      className={cn("inline-block size-2 rounded-full", className)}
      style={{ background: color ?? "#94a3b8" }}
    />
  );
}

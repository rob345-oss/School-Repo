import Link from "next/link";

import { cn } from "@/lib/utils";

export function GrowthLinkPill({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center rounded-full border border-[var(--growth-surface-border)] bg-[var(--growth-surface)] px-4 py-2 text-[13px] font-medium text-[var(--growth-ink)] shadow-sm backdrop-blur-sm transition-all duration-200 hover:border-[var(--growth-ring-soft)] hover:shadow-md active:scale-[0.98]",
        className,
      )}
    >
      {children}
    </Link>
  );
}

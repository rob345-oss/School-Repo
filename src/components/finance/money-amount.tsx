import { cn } from "@/lib/utils";

export function MoneyAmount({
  value,
  currency = "USD",
  className,
  signed = false,
}: {
  value: number;
  currency?: string;
  className?: string;
  signed?: boolean;
}) {
  const fmt = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    signDisplay: signed ? "exceptZero" : "auto",
    maximumFractionDigits: 2,
  });
  return (
    <span className={cn("finance-stat-value tabular-nums", className)}>
      {fmt.format(value)}
    </span>
  );
}

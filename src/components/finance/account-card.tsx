import Link from "next/link";

import { cn } from "@/lib/utils";
import type { FinanceAccount } from "@/types/finance";

import { MoneyAmount } from "./money-amount";

export function AccountCard({
  account,
  className,
}: {
  account: FinanceAccount;
  className?: string;
}) {
  const bal = Number(account.current_balance);
  return (
    <Link
      href={`/finance/transactions?account=${account.id}`}
      className={cn(
        "finance-panel-surface block rounded-2xl p-4 transition hover:opacity-95 sm:p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight">{account.name}</p>
          <p className="mt-0.5 truncate text-xs capitalize text-muted-foreground">
            {account.type.replace(/_/g, " ")}
            {account.institution ? ` · ${account.institution}` : ""}
          </p>
        </div>
        <MoneyAmount
          value={bal}
          currency={account.currency}
          className="text-base font-semibold sm:text-lg"
        />
      </div>
    </Link>
  );
}

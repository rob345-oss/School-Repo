"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { deleteFinanceTransaction } from "@/lib/finance/mutations";
import type { FinanceTransaction } from "@/types/finance";

import { CategoryBadge } from "./category-badge";
import { ConfirmDialog } from "./confirm-dialog";
import { MoneyAmount } from "./money-amount";

export function TransactionTable({
  rows,
  categoryNames,
  showDelete = false,
}: {
  rows: FinanceTransaction[];
  categoryNames?: Record<string, string>;
  showDelete?: boolean;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [pendingId, setPendingId] = React.useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<{
    id: string;
    label: string;
  } | null>(null);

  function requestDelete(t: FinanceTransaction) {
    setDeleteTarget({ id: t.id, label: t.description });
    setConfirmOpen(true);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setPendingId(deleteTarget.id);
    try {
      await deleteFinanceTransaction(deleteTarget.id);
      router.refresh();
    } finally {
      setPendingId(null);
    }
  }

  return (
    <>
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-border bg-muted/30 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Description</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3 text-right">Amount</th>
            {showDelete ? (
              <th className="w-14 px-2 py-3 text-right" aria-label="Actions" />
            ) : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id} className="border-b border-border/80 last:border-0">
              <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                {t.occurred_on}
              </td>
              <td className="max-w-[240px] px-4 py-3">
                <div className="truncate font-medium">{t.description}</div>
                {t.merchant_label ? (
                  <div className="truncate text-xs text-muted-foreground">
                    {t.merchant_label}
                  </div>
                ) : null}
              </td>
              <td className="px-4 py-3">
                {t.category_id ? (
                  <CategoryBadge
                    label={
                      categoryNames?.[t.category_id] ??
                      t.category_id.slice(0, 8)
                    }
                  />
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Uncategorized
                  </span>
                )}
              </td>
              <td
                className={cn(
                  "whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums",
                  Number(t.amount) < 0
                    ? "text-destructive"
                    : "text-emerald-600 dark:text-emerald-400",
                )}
              >
                <MoneyAmount value={Number(t.amount)} signed />
              </td>
              {showDelete ? (
                <td className="px-2 py-2 text-right align-middle">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    disabled={pendingId === t.id}
                    aria-label={`Delete transaction ${t.description}`}
                    onClick={() => requestDelete(t)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </td>
              ) : null}
            </tr>
          ))}
        </tbody>
      </table>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(open) => {
          setConfirmOpen(open);
          if (!open) setDeleteTarget(null);
        }}
        title="Delete this transaction?"
        description={
          deleteTarget
            ? `Remove “${deleteTarget.label}” permanently. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        onConfirm={confirmDelete}
      />
    </>
  );
}

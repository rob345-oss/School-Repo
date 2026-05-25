import { Receipt } from "lucide-react";

import { EmptyState } from "@/components/finance/empty-state";
import { MoneyAmount } from "@/components/finance/money-amount";
import { SectionHeader } from "@/components/finance/section-header";
import { requireUser } from "@/lib/auth";
import { listFinanceReceipts } from "@/lib/finance/queries";

export default async function FinanceReceiptsPage() {
  const { supabase, user } = await requireUser();
  const rows = await listFinanceReceipts(supabase, user.id);

  return (
    <div>
      <SectionHeader
        title="Receipt vault"
        description="Store URLs to files in Supabase Storage or external drives, then link back to transactions."
      />
      {rows.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No receipts"
          description="Upload scans or photos, attach vendor and amount, and mark tax relevance for year-end export."
        />
      ) : (
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.id} className="finance-panel-surface rounded-xl px-4 py-3 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="font-medium">{r.vendor ?? "Receipt"}</span>
                {r.amount != null ? (
                  <MoneyAmount value={Number(r.amount)} className="text-sm" />
                ) : null}
              </div>
              <p className="mt-1 truncate text-xs text-muted-foreground">{r.file_url}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

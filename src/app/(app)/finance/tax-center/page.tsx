import { SectionHeader } from "@/components/finance/section-header";
import { DataTable } from "@/components/finance/data-table";
import { TransactionTable } from "@/components/finance/transaction-table";
import { requireUser } from "@/lib/auth";
import { calendarMonthRange } from "@/lib/finance/month-range";
import { listFinanceCategories } from "@/lib/finance/queries";
import { taxRelevantExpenses } from "@/lib/finance/reports";

export default async function FinanceTaxCenterPage() {
  const { supabase, user } = await requireUser();
  const range = calendarMonthRange();
  const [txs, cats] = await Promise.all([
    taxRelevantExpenses(supabase, user.id, range),
    listFinanceCategories(supabase, user.id),
  ]);
  const catMap: Record<string, string> = {};
  for (const c of cats) catMap[c.id] = c.name;

  return (
    <div>
      <SectionHeader
        title="Tax center"
        description="This area is for organizing receipts and tax-flagged transactions only. It is not tax, legal, or accounting advice."
      />
      <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-foreground">
        <strong className="font-semibold">Disclaimer:</strong> Personal Finance OS does not provide tax advice.
        Export summaries for your CPA or tax software.
      </div>
      {txs.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No tax-relevant transactions in the current month. Mark rows on the transactions screen.
        </p>
      ) : (
        <DataTable>
          <TransactionTable rows={txs} categoryNames={catMap} />
        </DataTable>
      )}
    </div>
  );
}

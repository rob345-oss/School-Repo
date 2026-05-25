import { ListChecks } from "lucide-react";

import { DataTable } from "@/components/finance/data-table";
import { EmptyState } from "@/components/finance/empty-state";
import { SectionHeader } from "@/components/finance/section-header";
import { TransactionTable } from "@/components/finance/transaction-table";
import { requireUser } from "@/lib/auth";
import {
  listFinanceAccounts,
  listFinanceCategories,
  listFinanceTransactions,
} from "@/lib/finance/queries";

import { TransactionCreateForm } from "./transaction-create-form";

export default async function FinanceTransactionsPage() {
  const { supabase, user } = await requireUser();
  const [txs, cats, accounts] = await Promise.all([
    listFinanceTransactions(supabase, user.id, 100),
    listFinanceCategories(supabase, user.id),
    listFinanceAccounts(supabase, user.id),
  ]);
  const catMap: Record<string, string> = {};
  for (const c of cats) {
    catMap[c.id] = c.name;
  }

  return (
    <div>
      <SectionHeader
        title="Transactions"
        description="Income, expenses, transfers, and adjustments — splits and tax flags live on each row."
      />

      <div className="mb-8">
        <TransactionCreateForm
          categories={cats}
          accounts={accounts.map((a) => ({ id: a.id, name: a.name }))}
        />
      </div>

      {txs.length === 0 ? (
        <EmptyState
          icon={ListChecks}
          title="No transactions"
          description="Record spending and income manually now; later this table will hydrate from imports and bank links."
        />
      ) : (
        <DataTable>
          <TransactionTable rows={txs} categoryNames={catMap} showDelete />
        </DataTable>
      )}
    </div>
  );
}

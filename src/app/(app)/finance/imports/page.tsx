import { FileUp } from "lucide-react";

import { EmptyState } from "@/components/finance/empty-state";
import { SectionHeader } from "@/components/finance/section-header";
import { requireUser } from "@/lib/auth";
import { listFinanceImportBatches } from "@/lib/finance/queries";

export default async function FinanceImportsPage() {
  const { supabase, user } = await requireUser();
  const batches = await listFinanceImportBatches(supabase, user.id);

  return (
    <div>
      <SectionHeader
        title="Imports"
        description="Import batches capture CSV drops and future Plaid-style items — matching and duplicate detection are first-class."
      />
      <div className="mb-6 rounded-2xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
        Architecture: <code className="rounded bg-muted px-1">finance_import_batches</code>{" "}
        and <code className="rounded bg-muted px-1">finance_imported_transactions</code>{" "}
        are ready for a provider adapter (Plaid, MX, Finicity, Teller, CSV).
      </div>
      {batches.length === 0 ? (
        <EmptyState
          icon={FileUp}
          title="No import batches"
          description="When CSV or bank linking ships, each sync will create a batch with match status per row."
        />
      ) : (
        <ul className="space-y-2">
          {batches.map((b) => (
            <li key={b.id} className="finance-panel-surface rounded-xl px-4 py-3 text-sm">
              <span className="font-medium">{b.source_provider}</span>
              <span className="ml-2 text-muted-foreground">{b.file_name ?? b.id}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import { CalendarDays } from "lucide-react";

import { EmptyState } from "@/components/finance/empty-state";
import { MoneyAmount } from "@/components/finance/money-amount";
import { SectionHeader } from "@/components/finance/section-header";
import { requireUser } from "@/lib/auth";
import { listFinanceRecurringPayments } from "@/lib/finance/queries";

export default async function FinanceBillsPage() {
  const { supabase, user } = await requireUser();
  const bills = await listFinanceRecurringPayments(supabase, user.id);

  return (
    <div>
      <SectionHeader
        title="Bills & recurring"
        description="Rent, utilities, insurance, memberships — track next due dates and auto-pay."
      />
      {bills.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No recurring bills"
          description="Add rent, utilities, tuition, or software renewals. Reminders can fire days before the due date."
        />
      ) : (
        <ul className="space-y-2">
          {bills.map((b) => (
            <li
              key={b.id}
              className="finance-panel-surface flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm"
            >
              <span className="font-medium">{b.name}</span>
              <span className="text-muted-foreground">
                Next {b.next_due_on ?? "—"} ·{" "}
                <MoneyAmount value={Number(b.amount)} className="inline text-sm" />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

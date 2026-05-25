import { Landmark } from "lucide-react";

import { AccountCard } from "@/components/finance/account-card";
import { EmptyState } from "@/components/finance/empty-state";
import { SectionHeader } from "@/components/finance/section-header";
import { requireUser } from "@/lib/auth";
import { listFinanceAccounts } from "@/lib/finance/queries";

import { AccountCreateForm } from "./account-create-form";

export default async function FinanceAccountsPage() {
  const { supabase, user } = await requireUser();
  const accounts = await listFinanceAccounts(supabase, user.id);

  return (
    <div>
      <SectionHeader
        title="Accounts"
        description="Checking, savings, cards, loans, and investments — balances roll up into net worth."
      />

      <div className="mb-8">
        <AccountCreateForm />
      </div>

      {accounts.length === 0 ? (
        <EmptyState
          icon={Landmark}
          title="No accounts yet"
          description="Create your first account to start tracking balances and transactions. You can archive accounts anytime without losing history."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {accounts.map((a) => (
            <AccountCard key={a.id} account={a} />
          ))}
        </div>
      )}
    </div>
  );
}

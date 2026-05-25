import { Repeat } from "lucide-react";

import { EmptyState } from "@/components/finance/empty-state";
import { MoneyAmount } from "@/components/finance/money-amount";
import { SectionHeader } from "@/components/finance/section-header";
import { requireUser } from "@/lib/auth";
import { listFinanceCategories, listFinanceSubscriptions } from "@/lib/finance/queries";

import { SubscriptionCreateForm } from "./subscription-create-form";

export default async function FinanceSubscriptionsPage() {
  const { supabase, user } = await requireUser();
  const [subs, categories] = await Promise.all([
    listFinanceSubscriptions(supabase, user.id),
    listFinanceCategories(supabase, user.id),
  ]);

  return (
    <div>
      <SectionHeader
        title="Subscriptions"
        description="Monthly equivalents, renewal dates, and keep / review / cancel — built for subscription audits."
      />
      <div className="mb-8">
        <SubscriptionCreateForm categories={categories} />
      </div>
      {subs.length === 0 ? (
        <EmptyState
          icon={Repeat}
          title="No subscriptions tracked"
          description="Log streaming, cloud software, and memberships. Rate importance and usage to decide what to cut."
        />
      ) : (
        <ul className="space-y-2">
          {subs.map((s) => (
            <li
              key={s.id}
              className="finance-panel-surface flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 text-sm"
            >
              <div>
                <p className="font-medium">{s.service_name}</p>
                <p className="text-xs capitalize text-muted-foreground">{s.status}</p>
              </div>
              <MoneyAmount value={Number(s.monthly_equivalent)} className="text-sm" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

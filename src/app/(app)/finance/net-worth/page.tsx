import { ChartEmpty } from "@/components/finance/chart-empty";
import { SectionHeader } from "@/components/finance/section-header";
import { StatCard } from "@/components/finance/stat-card";
import { MoneyAmount } from "@/components/finance/money-amount";
import { ChartCard } from "@/components/finance/chart-card";
import { requireUser } from "@/lib/auth";
import { netWorth } from "@/lib/finance/reports";

export default async function FinanceNetWorthPage() {
  const { supabase, user } = await requireUser();
  const nw = await netWorth(supabase, user.id);

  return (
    <div>
      <SectionHeader
        title="Net worth"
        description="Assets minus liabilities from account types and explicit debt records."
      />
      <div className="grid gap-3 md:grid-cols-3">
        <StatCard title="Net worth">
          <MoneyAmount value={nw.net} />
        </StatCard>
        <StatCard title="Total assets">
          <MoneyAmount value={nw.assets} />
        </StatCard>
        <StatCard title="Total liabilities">
          <MoneyAmount value={nw.liabilities} />
        </StatCard>
      </div>
      <div className="mt-6">
        <ChartCard title="Net worth over time" subtitle="Historical snapshots not stored yet">
          <ChartEmpty message="No net worth history loaded. Add snapshot storage or imports to chart trends." />
        </ChartCard>
      </div>
    </div>
  );
}

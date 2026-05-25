import Link from "next/link";

import { SectionHeader } from "@/components/finance/section-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { ensureFinanceCategories } from "@/lib/finance/bootstrap";

export default async function FinanceSettingsPage() {
  await ensureFinanceCategories();

  return (
    <div>
      <SectionHeader
        title="Finance settings"
        description="Workspace-specific preferences. Global auth and theme stay under the main app settings."
      />
      <div className="finance-panel-surface max-w-lg space-y-4 rounded-2xl p-4 sm:p-5 text-sm">
        <p className="text-muted-foreground">
          Default categories were ensured for your account (idempotent). Currency defaults live on each account row.
        </p>
        <Link
          href="/settings"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "rounded-full")}
        >
          Open app settings
        </Link>
      </div>
    </div>
  );
}

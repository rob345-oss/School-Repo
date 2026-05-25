import { DM_Sans } from "next/font/google";

import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
import { ensureFinanceCategories } from "@/lib/finance/bootstrap";
import { cn } from "@/lib/utils";

const financeSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-finance",
  weight: ["400", "500", "600", "700"],
});

export default async function FinanceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();
  await ensureFinanceCategories();

  return (
    <div
      className={cn(
        financeSans.variable,
        "finance-os-root mx-auto w-full max-w-[1200px] px-1 pb-16 sm:px-2",
        "font-[family-name:var(--font-finance),var(--font-geist-sans),system-ui,sans-serif]",
      )}
    >
      {children}
    </div>
  );
}

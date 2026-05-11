import { Plus_Jakarta_Sans } from "next/font/google";

import { cn } from "@/lib/utils";

const growthSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-growth",
  weight: ["400", "500", "600", "700"],
});

export default function GrowthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        growthSans.variable,
        "growth-os-root mx-auto w-full max-w-[1200px] px-1 pb-16 sm:px-2",
        "font-[family-name:var(--font-growth),var(--font-geist-sans),system-ui,sans-serif]",
      )}
    >
      {children}
    </div>
  );
}

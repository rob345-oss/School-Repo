import { Outfit } from "next/font/google";

import { cn } from "@/lib/utils";

const ironmanSans = Outfit({
  subsets: ["latin"],
  variable: "--font-ironman",
  weight: ["400", "500", "600", "700"],
});

export default function IronmanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        ironmanSans.variable,
        "ironman-cc-root mx-auto w-full max-w-[1200px] px-0 pb-12 sm:px-1",
        "font-[family-name:var(--font-ironman),var(--font-geist-sans),system-ui,sans-serif]",
      )}
    >
      {children}
    </div>
  );
}

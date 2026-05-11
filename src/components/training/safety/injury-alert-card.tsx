import Link from "next/link";

import { IM } from "@/lib/ironman-paths";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function InjuryAlertCard({
  severe,
  recurring,
}: {
  severe: boolean;
  recurring: boolean;
}) {
  if (!severe && !recurring) return null;
  return (
    <Card className="border-destructive/60 bg-destructive/5">
      <CardContent className="space-y-3 pt-6 text-sm">
        <p className="text-destructive font-medium">Injury / pain — take it seriously</p>
        <p className="text-muted-foreground">
          {severe
            ? "You logged pain at a high severity. Ease up, prioritize recovery, and speak with a trusted coach, parent, guardian, or medical professional."
            : "Pain has been logged multiple times in the same area recently. Consider reducing intensity and getting guidance from a coach or clinician."}
        </p>
        <Link
          href={`${IM}/injury`}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Open injury log
        </Link>
      </CardContent>
    </Card>
  );
}

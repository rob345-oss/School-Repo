import Link from "next/link";

import { IM } from "@/lib/ironman-paths";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function PlanDisclaimer() {
  return (
    <Card className="border-dashed">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Training plan disclaimer</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground space-y-2 text-sm">
        <p>
          Plans here are templates you control. They do not replace individualized
          coaching, parental guidance, or medical advice. Adjust volume and
          intensity based on recovery, age, health conditions, and feedback from
          qualified professionals.
        </p>
        <p>
          <Link href={`${IM}/settings`} className="text-primary underline">
            Update profile &amp; phase
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

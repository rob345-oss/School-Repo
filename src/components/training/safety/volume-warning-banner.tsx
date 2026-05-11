import { AlertCircle } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export function VolumeWarningBanner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <Card className="border-amber-500/50 bg-amber-500/10">
      <CardContent className="flex gap-3 pt-6 text-sm">
        <AlertCircle className="size-5 shrink-0 text-amber-700 dark:text-amber-400" />
        <div className="space-y-1">
          <p className="font-medium text-amber-950 dark:text-amber-100">
            Training volume changed quickly
          </p>
          <p className="text-muted-foreground">
            Your recent weekly hours jumped compared to prior weeks. This is an
            informational flag only — consider recovery, sleep, and guidance
            from a coach or health professional before adding more load.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

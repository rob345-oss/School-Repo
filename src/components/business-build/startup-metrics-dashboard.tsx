"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { actionSaveMetric } from "@/app/(app)/growth/business-build/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BusinessMetric } from "@/types/business-build";

const COMMON_KEYS = [
  "features_shipped",
  "open_blockers",
  "active_experiments",
  "users_interviewed",
  "waitlist_signups",
  "beta_users",
  "conversion_rate",
  "mrr_usd",
  "churn_rate",
  "channels_tested",
];

function metricDisplay(m: BusinessMetric): string {
  if (m.value_numeric !== null && m.value_numeric !== undefined) {
    return String(m.value_numeric);
  }
  return m.value_text ?? "—";
}

export function StartupMetricsDashboard({ metrics }: { metrics: BusinessMetric[] }) {
  const router = useRouter();
  const [key, setKey] = React.useState(COMMON_KEYS[0] ?? "features_shipped");

  const byKey = React.useMemo(() => {
    const map = new Map<string, BusinessMetric>();
    for (const m of metrics) map.set(m.metric_key, m);
    return map;
  }, [metrics]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {COMMON_KEYS.map((k) => {
          const row = byKey.get(k);
          return (
            <Card
              key={k}
              className="growth-os-root border-[var(--growth-surface-border)] bg-[var(--growth-surface)]"
            >
              <CardHeader className="pb-1">
                <CardTitle className="text-sm font-medium capitalize text-[var(--growth-ink)]">
                  {k.replace(/_/g, " ")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold tabular-nums text-[var(--growth-ink)]">
                  {row ? metricDisplay(row) : "—"}
                </p>
                {row ? (
                  <p className="mt-1 text-[10px] text-muted-foreground">Recorded {row.recorded_on}</p>
                ) : (
                  <p className="mt-1 text-[10px] text-muted-foreground">No data yet</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="growth-os-root border-[var(--growth-surface-border)]">
        <CardHeader>
          <CardTitle className="text-base">Log a metric snapshot</CardTitle>
          <p className="text-xs text-muted-foreground">
            Each save appends a new row for that key (latest shown above). Use numeric for rates and
            counts.
          </p>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            action={async (fd) => {
              try {
                await actionSaveMetric(fd);
                toast.success("Metric saved");
                router.refresh();
              } catch {
                toast.error("Save failed");
              }
            }}
          >
            <div className="sm:col-span-2">
              <Label>Metric key</Label>
              <Select value={key} onValueChange={(v) => setKey(v ?? COMMON_KEYS[0])}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COMMON_KEYS.map((k) => (
                    <SelectItem key={k} value={k}>
                      {k}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <input type="hidden" name="metric_key" value={key} />
            </div>
            <div>
              <Label htmlFor="mv-num">Numeric value</Label>
              <Input id="mv-num" name="value_numeric" type="number" step="any" className="mt-1" />
            </div>
            <div>
              <Label htmlFor="mv-txt">Text value (optional)</Label>
              <Input id="mv-txt" name="value_text" className="mt-1" placeholder="e.g. 3.2%" />
            </div>
            <div>
              <Label htmlFor="mv-date">Recorded on</Label>
              <Input
                id="mv-date"
                name="recorded_on"
                type="date"
                className="mt-1"
                defaultValue={new Date().toISOString().slice(0, 10)}
              />
            </div>
            <div className="flex items-end">
              <Button type="submit">Save snapshot</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

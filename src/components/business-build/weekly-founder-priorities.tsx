"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { actionSaveWeeklyPriorities } from "@/app/(app)/growth/business-build/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { BusinessWeeklyPriorities } from "@/types/business-build";

export function WeeklyFounderPriorities({
  weekStart,
  weekly,
}: {
  weekStart: string;
  weekly: BusinessWeeklyPriorities | null;
}) {
  const router = useRouter();

  return (
    <Card className="growth-os-root border-[var(--growth-surface-border)] bg-[var(--growth-surface)]">
      <CardHeader>
        <CardTitle className="text-base text-[var(--growth-ink)]">Weekly founder priorities</CardTitle>
        <p className="text-xs text-[var(--growth-ink-muted)]">
          Week starting (UTC Monday) {weekStart}. Update this every Monday to keep execution sharp.
        </p>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-3"
          action={async (fd) => {
            try {
              await actionSaveWeeklyPriorities(fd);
              toast.success("Week saved");
              router.refresh();
            } catch {
              toast.error("Could not save");
            }
          }}
        >
          <input type="hidden" name="week_start" value={weekStart} />
          <div>
            <Label htmlFor="wp1">Priority 1</Label>
            <Input
              id="wp1"
              name="priority_1"
              defaultValue={weekly?.priority_1 ?? ""}
              placeholder="Most important outcome"
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="wp2">Priority 2</Label>
            <Input id="wp2" name="priority_2" defaultValue={weekly?.priority_2 ?? ""} className="mt-1" />
          </div>
          <div>
            <Label htmlFor="wp3">Priority 3</Label>
            <Input id="wp3" name="priority_3" defaultValue={weekly?.priority_3 ?? ""} className="mt-1" />
          </div>
          <div>
            <Label htmlFor="wkd">Key decision</Label>
            <Textarea
              id="wkd"
              name="key_decision"
              rows={2}
              defaultValue={weekly?.key_decision ?? ""}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="wkm">Key metric to improve</Label>
            <Input id="wkm" name="key_metric" defaultValue={weekly?.key_metric ?? ""} className="mt-1" />
          </div>
          <div>
            <Label htmlFor="wkr">Key risk</Label>
            <Textarea id="wkr" name="key_risk" rows={2} defaultValue={weekly?.key_risk ?? ""} className="mt-1" />
          </div>
          <div>
            <Label htmlFor="wn">Notes / reflection</Label>
            <Textarea id="wn" name="notes" rows={3} defaultValue={weekly?.notes ?? ""} className="mt-1" />
          </div>
          <Button type="submit" size="sm">
            Save week
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

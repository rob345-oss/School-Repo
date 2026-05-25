"use client";

import * as React from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function DateRangePicker({
  start,
  end,
  onChange,
  className,
}: {
  start: string;
  end: string;
  onChange: (next: { start: string; end: string }) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end gap-3", className)}>
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">From</Label>
        <Input
          type="date"
          value={start}
          onChange={(e) => onChange({ start: e.target.value, end })}
          className="h-9 w-[11rem]"
        />
      </div>
      <div className="space-y-1">
        <Label className="text-xs text-muted-foreground">To</Label>
        <Input
          type="date"
          value={end}
          onChange={(e) => onChange({ start, end: e.target.value })}
          className="h-9 w-[11rem]"
        />
      </div>
    </div>
  );
}

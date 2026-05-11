"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type ClassOption = {
  id: string;
  name: string;
  color?: string | null;
};

export function ClassPicker({
  value,
  onChange,
  classes,
  placeholder = "No class",
  allowEmpty = true,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
  classes: ClassOption[];
  placeholder?: string;
  allowEmpty?: boolean;
}) {
  return (
    <Select
      value={value ?? "__none__"}
      onValueChange={(v) => onChange(v === "__none__" ? null : v)}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {allowEmpty ? (
          <SelectItem value="__none__">{placeholder}</SelectItem>
        ) : null}
        {classes.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            <span className="inline-flex items-center gap-2">
              {c.color ? (
                <span
                  className="size-2.5 rounded-full"
                  style={{ background: c.color }}
                />
              ) : null}
              {c.name}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function FinanceBarChart({
  data,
  dataKey,
  nameKey,
}: {
  data: Record<string, string | number>[];
  dataKey: string;
  nameKey: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={220} minHeight={200}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border/60" />
        <XAxis dataKey={nameKey} tick={{ fontSize: 11 }} stroke="currentColor" className="text-muted-foreground" />
        <YAxis width={44} tick={{ fontSize: 11 }} stroke="currentColor" className="text-muted-foreground" />
        <Tooltip
          contentStyle={{
            borderRadius: 12,
            border: "1px solid hsl(var(--border))",
            background: "hsl(var(--popover))",
          }}
        />
        <Bar dataKey={dataKey} fill="oklch(0.55 0.18 280)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

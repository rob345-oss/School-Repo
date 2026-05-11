"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export function CheckinChart({
  data,
}: {
  data: { date: string; score: number; status: string }[];
}) {
  if (data.length === 0) return null;
  return (
    <div className="h-56 w-full rounded-lg border p-2">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis dataKey="date" tick={{ fontSize: 10 }} />
          <YAxis domain={[0, 5]} tick={{ fontSize: 10 }} />
          <Tooltip />
          <Line type="monotone" dataKey="score" stroke="hsl(var(--chart-2))" dot />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { VolumeWarningBanner } from "@/components/training/safety/volume-warning-banner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { detectVolumeSpikeWeeeks } from "@/lib/training-metrics";

export type WeekAgg = {
  label: string;
  swim_km: number;
  bike_km: number;
  run_km: number;
  hours: number;
  longest_swim: number;
  longest_bike: number;
  longest_run: number;
};

export function VolumeCharts({
  weeks,
  streak,
}: {
  weeks: WeekAgg[];
  streak: number;
}) {
  const hours = weeks.map((w) => w.hours);
  const spike = detectVolumeSpikeWeeeks(hours);

  return (
    <div className="space-y-6">
      <VolumeWarningBanner show={spike} />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Weekly volume (hours) · consistency streak {streak} day
            {streak === 1 ? "" : "s"}
          </CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeks}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar
                dataKey="hours"
                name="Hours"
                fill="hsl(var(--chart-2))"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Distance by sport (km)</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeks}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="swim_km" name="Swim" stackId="a" fill="hsl(var(--chart-3))" />
              <Bar dataKey="bike_km" name="Bike" stackId="a" fill="hsl(var(--chart-4))" />
              <Bar dataKey="run_km" name="Run" stackId="a" fill="hsl(var(--chart-5))" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Longest workout by sport (km or hours for swim proxy)
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm sm:grid-cols-3">
          {weeks.slice(-1).map((w) => (
            <div key={w.label} className="space-y-1 rounded-lg border p-3">
              <p className="text-muted-foreground">This window</p>
              <p>Swim: {w.longest_swim.toFixed(2)} km</p>
              <p>Bike: {w.longest_bike.toFixed(2)} km</p>
              <p>Run: {w.longest_run.toFixed(2)} km</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { updateProfile } from "@/app/actions/training";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function SettingsForm({
  profile,
  races,
}: {
  profile: Record<string, unknown> | null;
  races: { id: string; name: string; race_date: string }[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            start(async () => {
              try {
                const race = (fd.get("active_race_id") as string) || "";
                await updateProfile({
                  display_name: (fd.get("display_name") as string) || null,
                  timezone: (fd.get("timezone") as string) || "UTC",
                  unit_system: fd.get("unit_system") as string,
                  current_training_phase:
                    (fd.get("current_training_phase") as string) || null,
                  active_race_id: race.length ? race : null,
                });
                toast.success("Saved");
                router.refresh();
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Failed");
              }
            });
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="display_name">Display name</Label>
            <Input
              id="display_name"
              name="display_name"
              defaultValue={(profile?.display_name as string) ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="timezone">Timezone</Label>
            <Input
              id="timezone"
              name="timezone"
              placeholder="America/New_York"
              defaultValue={(profile?.timezone as string) ?? "UTC"}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="unit_system">Units</Label>
            <select
              id="unit_system"
              name="unit_system"
              className="border-input bg-background flex h-10 w-full rounded-md border px-3 py-2 text-sm"
              defaultValue={(profile?.unit_system as string) ?? "metric"}
            >
              <option value="metric">Metric</option>
              <option value="imperial">Imperial</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="current_training_phase">Current training phase (label)</Label>
            <Input
              id="current_training_phase"
              name="current_training_phase"
              placeholder="e.g. Build 2"
              defaultValue={(profile?.current_training_phase as string) ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="active_race_id">Active race</Label>
            <select
              id="active_race_id"
              name="active_race_id"
              className="border-input bg-background flex h-10 w-full rounded-md border px-3 py-2 text-sm"
              defaultValue={(profile?.active_race_id as string) ?? ""}
            >
              <option value="">None</option>
              {races.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.race_date})
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" disabled={pending}>
            Save
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

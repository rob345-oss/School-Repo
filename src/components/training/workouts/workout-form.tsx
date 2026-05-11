"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { saveWorkout } from "@/app/actions/training";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IM } from "@/lib/ironman-paths";
import type { SportType, WorkoutStatus } from "@/lib/types/training";

const SPORTS: SportType[] = [
  "swim",
  "bike",
  "run",
  "strength",
  "mobility",
  "rest",
];

const STATUS: WorkoutStatus[] = ["planned", "completed", "skipped"];

const selectClass =
  "border-input bg-background flex h-10 w-full rounded-md border px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function numStr(v: unknown): string | number {
  if (v === null || v === undefined || v === "") return "";
  if (typeof v === "number") return v;
  if (typeof v === "string") return v;
  return "";
}

function numOrNull(v: FormDataEntryValue | null) {
  if (v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function WorkoutForm({
  workout,
}: {
  workout?: Record<string, unknown>;
}) {
  const router = useRouter();
  const id = (workout?.id as string | undefined) ?? null;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const volumeJumpNote =
      (fd.get("_volume_note") as string | null)?.trim() || null;
    try {
      await saveWorkout(id, {
        sport_type: fd.get("sport_type") as string,
        scheduled_date: fd.get("scheduled_date") as string,
        start_time: (fd.get("start_time") as string) || null,
        status: fd.get("status") as string,
        planned_duration_minutes: numOrNull(fd.get("planned_duration_minutes")),
        planned_distance_km: numOrNull(fd.get("planned_distance_km")),
        planned_intensity: (fd.get("planned_intensity") as string) || null,
        planned_rpe: numOrNull(fd.get("planned_rpe")),
        actual_duration_minutes: numOrNull(fd.get("actual_duration_minutes")),
        actual_distance_km: numOrNull(fd.get("actual_distance_km")),
        actual_intensity: (fd.get("actual_intensity") as string) || null,
        actual_rpe: numOrNull(fd.get("actual_rpe")),
        avg_heart_rate: numOrNull(fd.get("avg_heart_rate")),
        avg_pace_sec_per_km: numOrNull(fd.get("avg_pace_sec_per_km")),
        avg_speed_kmh: numOrNull(fd.get("avg_speed_kmh")),
        avg_power_watts: numOrNull(fd.get("avg_power_watts")),
        how_felt: (fd.get("how_felt") as string) || null,
        pain_injury_notes: (fd.get("pain_injury_notes") as string) || null,
        lessons_learned: (fd.get("lessons_learned") as string) || null,
        notes: (fd.get("notes") as string) || null,
        completed_at:
          (fd.get("status") as string) === "completed"
            ? new Date().toISOString()
            : null,
        updated_at: new Date().toISOString(),
      });
      if (volumeJumpNote) {
        toast.message("Volume note", {
          description:
            "If you recently increased duration or intensity sharply, prioritize sleep and easy days — this app does not prescribe training.",
        });
      }
      toast.success("Workout saved");
      router.push(`${IM}/calendar`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-3xl space-y-6">
      <input type="hidden" name="id" value={id ?? ""} />
      <Card>
        <CardHeader>
          <CardTitle>Schedule &amp; plan</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="sport_type">Sport</Label>
            <select
              id="sport_type"
              name="sport_type"
              className={selectClass}
              defaultValue={(workout?.sport_type as string) ?? "run"}
            >
              {SPORTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="scheduled_date">Date</Label>
            <Input
              id="scheduled_date"
              name="scheduled_date"
              type="date"
              required
              defaultValue={(workout?.scheduled_date as string) ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="start_time">Start time</Label>
            <Input
              id="start_time"
              name="start_time"
              type="time"
              defaultValue={((workout?.start_time as string) ?? "").slice(0, 5)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="planned_duration_minutes">
              Planned duration (min)
            </Label>
            <Input
              id="planned_duration_minutes"
              name="planned_duration_minutes"
              type="number"
              min={0}
              defaultValue={numStr(workout?.planned_duration_minutes)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="planned_distance_km">Planned distance (km)</Label>
            <Input
              id="planned_distance_km"
              name="planned_distance_km"
              type="number"
              step="0.01"
              min={0}
              defaultValue={numStr(workout?.planned_distance_km)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="planned_intensity">Planned intensity</Label>
            <Input
              id="planned_intensity"
              name="planned_intensity"
              placeholder="Easy / steady / tempo / race"
              defaultValue={(workout?.planned_intensity as string) ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="planned_rpe">Planned RPE (1–10)</Label>
            <Input
              id="planned_rpe"
              name="planned_rpe"
              type="number"
              min={1}
              max={10}
              defaultValue={numStr(workout?.planned_rpe)}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="notes">Workout notes</Label>
            <Textarea
              id="notes"
              name="notes"
              rows={2}
              defaultValue={(workout?.notes as string) ?? ""}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Completion &amp; actuals</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              className={selectClass}
              defaultValue={(workout?.status as string) ?? "planned"}
            >
              {STATUS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="actual_duration_minutes">
              Actual duration (min)
            </Label>
            <Input
              id="actual_duration_minutes"
              name="actual_duration_minutes"
              type="number"
              min={0}
              defaultValue={numStr(workout?.actual_duration_minutes)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="actual_distance_km">Actual distance (km)</Label>
            <Input
              id="actual_distance_km"
              name="actual_distance_km"
              type="number"
              step="0.01"
              min={0}
              defaultValue={numStr(workout?.actual_distance_km)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="actual_intensity">Actual intensity</Label>
            <Input
              id="actual_intensity"
              name="actual_intensity"
              defaultValue={(workout?.actual_intensity as string) ?? ""}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="actual_rpe">Actual RPE (1–10)</Label>
            <Input
              id="actual_rpe"
              name="actual_rpe"
              type="number"
              min={1}
              max={10}
              defaultValue={numStr(workout?.actual_rpe)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="avg_heart_rate">Avg HR (bpm)</Label>
            <Input
              id="avg_heart_rate"
              name="avg_heart_rate"
              type="number"
              min={0}
              defaultValue={numStr(workout?.avg_heart_rate)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="avg_pace_sec_per_km">Avg pace (sec / km)</Label>
            <Input
              id="avg_pace_sec_per_km"
              name="avg_pace_sec_per_km"
              type="number"
              min={0}
              defaultValue={numStr(workout?.avg_pace_sec_per_km)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="avg_speed_kmh">Avg speed (km/h)</Label>
            <Input
              id="avg_speed_kmh"
              name="avg_speed_kmh"
              type="number"
              step="0.1"
              min={0}
              defaultValue={numStr(workout?.avg_speed_kmh)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="avg_power_watts">Avg power (W)</Label>
            <Input
              id="avg_power_watts"
              name="avg_power_watts"
              type="number"
              min={0}
              defaultValue={numStr(workout?.avg_power_watts)}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="how_felt">How it felt</Label>
            <Textarea
              id="how_felt"
              name="how_felt"
              rows={2}
              defaultValue={(workout?.how_felt as string) ?? ""}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="pain_injury_notes">
              Pain / injury warnings (be specific)
            </Label>
            <Textarea
              id="pain_injury_notes"
              name="pain_injury_notes"
              rows={2}
              defaultValue={(workout?.pain_injury_notes as string) ?? ""}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="lessons_learned">Lessons learned</Label>
            <Textarea
              id="lessons_learned"
              name="lessons_learned"
              rows={2}
              defaultValue={(workout?.lessons_learned as string) ?? ""}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="_volume_note">
              Optional: note if you increased volume or intensity this week
            </Label>
            <Input
              id="_volume_note"
              name="_volume_note"
              placeholder="Triggers a gentle reminder only — not a prescription"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button type="submit">Save workout</Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

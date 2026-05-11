"use client";

import * as React from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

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
import { PageHeader } from "@/components/app/page-header";

import { logFocusSession } from "@/app/actions";

const PRESETS = [25, 45, 60, 90];

export function FocusClient({
  tasks,
  sessions,
}: {
  tasks: { id: string; title: string }[];
  sessions: { id: string; label: string | null; started_at: string; duration_min: number | null }[];
}) {
  const [duration, setDuration] = React.useState(25);
  const [taskId, setTaskId] = React.useState<string | null>(null);
  const [label, setLabel] = React.useState("");
  const [running, setRunning] = React.useState(false);
  const [secondsLeft, setSecondsLeft] = React.useState(25 * 60);
  const startedAtRef = React.useRef<Date | null>(null);

  React.useEffect(() => {
    if (!running) {
      setSecondsLeft(duration * 60);
    }
  }, [duration, running]);

  React.useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          finish(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  function start() {
    startedAtRef.current = new Date();
    setRunning(true);
  }
  function pause() {
    setRunning(false);
  }
  function reset() {
    setRunning(false);
    setSecondsLeft(duration * 60);
    startedAtRef.current = null;
  }

  async function finish(autoCompleted: boolean) {
    setRunning(false);
    const start = startedAtRef.current;
    const end = new Date();
    const usedMin = start
      ? Math.max(1, Math.round((end.getTime() - start.getTime()) / 60000))
      : duration;
    if (start) {
      try {
        await logFocusSession({
          startedAt: start.toISOString(),
          endedAt: end.toISOString(),
          durationMin: usedMin,
          label: label || null,
          taskId,
        });
        toast.success(autoCompleted ? "Focus session complete!" : "Session logged");
      } catch {
        toast.error("Could not save session");
      }
    }
    startedAtRef.current = null;
    setSecondsLeft(duration * 60);
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  return (
    <div>
      <PageHeader title="Focus session" description="A simple Pomodoro-style timer." />
      <div className="grid gap-4 lg:grid-cols-[1fr,360px]">
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-6 py-12">
            <div className="text-7xl font-bold tabular-nums tracking-tight md:text-8xl">
              {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
            </div>
            <div className="flex gap-2">
              {!running ? (
                <Button onClick={start} className="gap-2">
                  <Play className="size-4" /> Start
                </Button>
              ) : (
                <Button onClick={pause} variant="secondary" className="gap-2">
                  <Pause className="size-4" /> Pause
                </Button>
              )}
              <Button onClick={() => finish(false)} variant="outline">
                Finish
              </Button>
              <Button onClick={reset} variant="ghost" className="gap-2">
                <RotateCcw className="size-4" /> Reset
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Setup</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-1.5">
              <Label>Duration (minutes)</Label>
              <div className="flex flex-wrap gap-2">
                {PRESETS.map((p) => (
                  <Button
                    key={p}
                    size="sm"
                    variant={duration === p ? "default" : "outline"}
                    onClick={() => setDuration(p)}
                    disabled={running}
                  >
                    {p}
                  </Button>
                ))}
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="label">Label</Label>
              <Input
                id="label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Bio review"
              />
            </div>
            <div className="grid gap-1.5">
              <Label>Linked task (optional)</Label>
              <Select
                value={taskId ?? "__none__"}
                onValueChange={(v) => setTaskId(v === "__none__" ? null : v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pick a task" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">No task</SelectItem>
                  {tasks.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Recent sessions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No focus sessions logged yet.</p>
          ) : (
            sessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-lg border bg-background p-2 text-sm"
              >
                <span className="flex items-center gap-2">
                  <Timer className="size-3.5 text-muted-foreground" />
                  {s.label ?? "Focus"}
                </span>
                <span className="text-muted-foreground">
                  {format(new Date(s.started_at), "MMM d, h:mm a")} ·{" "}
                  {s.duration_min ?? "?"}m
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

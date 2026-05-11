"use client";

import { format } from "date-fns";
import { motion } from "framer-motion";
import { Check, Trash2 } from "lucide-react";

import { GrowthEmpty } from "@/components/growth/growth-empty";
import { GrowthPanel } from "@/components/growth/growth-panel";
import { GrowthPanelTitle } from "@/components/growth/growth-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  HABIT_CADENCES,
  type HabitCadence,
  habitCadenceLabel,
  parseHabitCadence,
} from "@/lib/habit-cadence";
import { cn } from "@/lib/utils";
import {
  createHabit,
  deleteHabit,
  toggleHabitDay,
  updateHabitCadence,
} from "./actions";

type HabitRow = { id: string; name: string; cadence: string };
type LogRow = { habit_id: string; logged_date: string };

const fieldClass =
  "rounded-xl border-[var(--growth-surface-border)] bg-white/50 text-[var(--growth-ink)] placeholder:text-[var(--growth-ink-muted)] dark:bg-black/20";

function habitSecondaryLine(cadence: HabitCadence, isDone: boolean): string {
  if (cadence === "daily") {
    return isDone ? "Completed for today" : "Tap to log today";
  }
  if (isDone) return "Logged for this check-in";
  return "Tap when you complete it";
}

export function HabitsClient({
  habits,
  logs,
  today,
}: {
  habits: HabitRow[];
  logs: LogRow[];
  today: string;
}) {
  const logged = new Set(
    logs.map((l) => `${l.habit_id}:${l.logged_date}`),
  );

  return (
    <div className="space-y-8">
      <GrowthPanel padding="md">
        <GrowthPanelTitle className="mb-4">New habit</GrowthPanelTitle>
        <form
          action={createHabit}
          className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end"
        >
          <div className="min-w-0 flex-1 space-y-1.5">
            <label className="text-xs font-medium text-[var(--growth-ink-muted)]">
              Name
            </label>
            <Input
              name="name"
              placeholder="e.g. Morning movement, deep reading…"
              required
              className={cn("h-11", fieldClass)}
            />
          </div>
          <div className="w-full space-y-1.5 sm:w-44">
            <label className="text-xs font-medium text-[var(--growth-ink-muted)]">
              Frequency
            </label>
            <select
              name="cadence"
              defaultValue="daily"
              className={cn(
                "h-11 w-full px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30",
                fieldClass,
              )}
            >
              {HABIT_CADENCES.map((c) => (
                <option key={c} value={c}>
                  {habitCadenceLabel(c)}
                </option>
              ))}
            </select>
          </div>
          <Button
            type="submit"
            className="h-11 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-8 text-white shadow-lg shadow-teal-500/20 hover:from-emerald-500/95 hover:to-teal-600/95"
          >
            Add habit
          </Button>
        </form>
      </GrowthPanel>

      <div className="space-y-3">
        {!habits.length ? (
          <GrowthEmpty
            title="Start with one small habit"
            description="Tiny commitments compound. Add a habit you can complete in under two minutes."
          />
        ) : (
          habits.map((h, i) => {
            const cadence = parseHabitCadence(h.cadence);
            const isDone = logged.has(`${h.id}:${today}`);
            return (
              <motion.div
                key={h.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: i * 0.04 }}
              >
                <GrowthPanel
                  padding="sm"
                  className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <button
                      type="button"
                      aria-pressed={isDone}
                      aria-label={
                        isDone ? "Remove log for today" : "Log completion"
                      }
                      onClick={() => toggleHabitDay(h.id, today)}
                      className={cn(
                        "flex size-11 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300",
                        isDone
                          ? "border-emerald-500 bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-md shadow-emerald-500/25"
                          : "border-[var(--growth-surface-border)] bg-[var(--growth-surface)] hover:border-emerald-500/40",
                      )}
                    >
                      {isDone ? (
                        <Check className="size-5" strokeWidth={2.5} />
                      ) : null}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "truncate font-medium text-[var(--growth-ink)]",
                          isDone && "text-[var(--growth-ink-muted)] line-through decoration-emerald-500/50",
                        )}
                      >
                        {h.name}
                      </p>
                      <p className="text-xs text-[var(--growth-ink-muted)]">
                        {habitSecondaryLine(cadence, isDone)}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                    <div className="w-[9.5rem]">
                      <Select
                        value={cadence}
                        onValueChange={(v) => {
                          if (v) void updateHabitCadence(h.id, v);
                        }}
                      >
                        <SelectTrigger
                          size="sm"
                          className={cn(
                            "h-9 w-full border-[var(--growth-surface-border)] bg-[var(--growth-surface)] text-[var(--growth-ink)]",
                          )}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {HABIT_CADENCES.map((c) => (
                            <SelectItem key={c} value={c}>
                              {habitCadenceLabel(c)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      className="shrink-0 text-[var(--growth-ink-muted)] hover:text-destructive"
                      aria-label={`Delete ${h.name}`}
                      onClick={() => deleteHabit(h.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </GrowthPanel>
              </motion.div>
            );
          })
        )}
      </div>

      <p className="text-center text-xs text-[var(--growth-ink-muted)]">
        {format(new Date(today + "T12:00:00"), "EEEE, MMMM d")}
      </p>
    </div>
  );
}

"use client";

import { useMemo, useState, useTransition } from "react";
import { format, parseISO } from "date-fns";
import { ClipboardPlus } from "lucide-react";
import { toast } from "sonner";

import { upsertRow } from "@/app/actions/training";
import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IM } from "@/lib/ironman-paths";

const LOG_FIELDS = [
  { key: "logged_at", label: "When", type: "datetime-local" as const },
  {
    key: "calories",
    label: "Calories (kcal)",
    type: "number" as const,
    required: true as const,
  },
  { key: "pre_workout", label: "Pre-workout", type: "textarea" as const },
  { key: "during_workout", label: "During workout", type: "textarea" as const },
  { key: "post_workout", label: "Post-workout", type: "textarea" as const },
  { key: "hydration", label: "Hydration", type: "textarea" as const },
  { key: "electrolytes", label: "Electrolytes", type: "textarea" as const },
  { key: "worked_well", label: "What worked", type: "textarea" as const },
  { key: "did_not_work", label: "What didn’t work", type: "textarea" as const },
  { key: "notes", label: "Notes", type: "textarea" as const },
];

const FAV_FIELDS = [
  { key: "name", label: "Name", type: "text" as const },
  { key: "meal_context", label: "Context (pre/during/post)", type: "text" as const },
  {
    key: "calories",
    label: "Typical calories (kcal)",
    type: "number" as const,
    placeholder: "Optional — 0 if unknown",
  },
  { key: "details", label: "Details", type: "textarea" as const },
];

function nutritionLogPayloadFromFavorite(fav: Record<string, unknown>) {
  const name = String(fav.name ?? "").trim() || "Favorite meal";
  const ctx = String(fav.meal_context ?? "").trim();
  const details = String(fav.details ?? "").trim();
  const rawCal = fav.calories;
  const n =
    rawCal == null || rawCal === ""
      ? 0
      : Math.round(Number(rawCal));
  const calories = Number.isFinite(n) ? Math.max(0, n) : 0;
  const header = ctx ? `${name} · ${ctx}` : name;
  const notes = details ? `${header}\n\n${details}` : header;
  return {
    logged_at: new Date().toISOString(),
    calories,
    notes,
  };
}

function AddFavoriteToDailyLogButton({ fav }: { fav: Record<string, unknown> }) {
  const [pending, start] = useTransition();
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className="gap-1.5"
      disabled={pending}
      onClick={() => {
        start(async () => {
          try {
            await upsertRow(
              "nutrition_logs",
              null,
              nutritionLogPayloadFromFavorite(fav),
              [`${IM}/nutrition`],
            );
            toast.success("Added to nutrition log");
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Could not add to log");
          }
        });
      }}
    >
      <ClipboardPlus className="size-3.5 shrink-0" />
      Add to today&apos;s log
    </Button>
  );
}

function NutritionCalorieDaySummary({
  logs,
}: {
  logs: Record<string, unknown>[];
}) {
  const { todayKey, todayTotal, rows } = useMemo(() => {
    const byDay = new Map<string, number>();
    for (const row of logs) {
      const raw = row.logged_at ?? row.created_at;
      if (raw == null || typeof raw !== "string") continue;
      let d: Date;
      try {
        d = parseISO(raw);
      } catch {
        continue;
      }
      if (Number.isNaN(d.getTime())) continue;
      const day = format(d, "yyyy-MM-dd");
      const c = Number(row.calories ?? 0);
      byDay.set(day, (byDay.get(day) ?? 0) + (Number.isFinite(c) ? c : 0));
    }
    const sorted = [...byDay.entries()].sort((a, b) => b[0].localeCompare(a[0]));
    const tk = format(new Date(), "yyyy-MM-dd");
    return {
      todayKey: tk,
      todayTotal: byDay.get(tk) ?? 0,
      rows: sorted,
    };
  }, [logs]);

  if (rows.length === 0) return null;

  return (
    <div className="ironman-panel-surface space-y-3 rounded-2xl border p-4 text-sm">
      <p className="text-[var(--im-ink-muted)] text-xs font-semibold uppercase tracking-wide">
        Calories by day
      </p>
      <p className="text-[var(--im-ink)] text-lg font-semibold tabular-nums tracking-tight">
        Today · {todayTotal.toLocaleString()}{" "}
        <span className="text-muted-foreground text-sm font-normal">kcal</span>
      </p>
      {rows.some(([d]) => d !== todayKey) ? (
        <ul className="text-muted-foreground max-h-48 space-y-1.5 overflow-y-auto pr-1">
          {rows
            .filter(([day]) => day !== todayKey)
            .slice(0, 14)
            .map(([day, kcal]) => (
              <li key={day} className="flex justify-between gap-4 tabular-nums">
                <span>
                  {format(new Date(`${day}T12:00:00`), "EEE, MMM d")}
                </span>
                <span>{kcal.toLocaleString()} kcal</span>
              </li>
            ))}
        </ul>
      ) : (
        <p className="text-muted-foreground text-xs">
          Prior days will list here once you log meals on those dates.
        </p>
      )}
    </div>
  );
}

export function IronmanNutritionTabs({
  logs,
  favs,
  defaultTab,
  openCreateLogs,
  openCreateFavs,
}: {
  logs: Record<string, unknown>[];
  favs: Record<string, unknown>[];
  defaultTab: "logs" | "favorites";
  openCreateLogs: boolean;
  openCreateFavs: boolean;
}) {
  const [tab, setTab] = useState(defaultTab);
  const initialLogForm = useMemo(
    () => ({ logged_at: format(new Date(), "yyyy-MM-dd'T'HH:mm") }),
    [],
  );

  return (
    <Tabs
      value={tab}
      onValueChange={(v) => setTab(v as "logs" | "favorites")}
      className="space-y-4"
    >
      <TabsList className="w-full justify-start overflow-x-auto">
        <TabsTrigger value="logs">Nutrition log</TabsTrigger>
        <TabsTrigger value="favorites">Favorite meals</TabsTrigger>
      </TabsList>
      {tab === "logs" ? (
        <div className="space-y-4">
          <NutritionCalorieDaySummary logs={logs} />
          <SimpleCrudPage
            title="Nutrition log"
            description="Fuel, hydration, and what worked for training — not medical nutrition advice."
            table="nutrition_logs"
            rows={logs}
            fields={LOG_FIELDS}
            revalidatePaths={[`${IM}/nutrition`]}
            createInSheet
            initialSheetOpen={openCreateLogs}
            initialCreateForm={initialLogForm}
            omitNullKeys
          />
        </div>
      ) : (
        <SimpleCrudPage
          title="Favorite meals"
          description="Quick templates you can copy on busy training days."
          table="favorite_meals"
          rows={favs}
          fields={FAV_FIELDS}
          revalidatePaths={[`${IM}/nutrition`]}
          createInSheet
          initialSheetOpen={openCreateFavs}
          omitNullKeys
          rowExtraActions={(row) => <AddFavoriteToDailyLogButton fav={row} />}
        />
      )}
    </Tabs>
  );
}

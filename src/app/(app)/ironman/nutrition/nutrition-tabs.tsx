"use client";

import { useState } from "react";

import { SimpleCrudPage } from "@/components/training/simple-crud-page";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IM } from "@/lib/ironman-paths";

const LOG_FIELDS = [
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
  { key: "details", label: "Details", type: "textarea" as const },
];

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
        <SimpleCrudPage
          title="Nutrition log"
          description="Fuel, hydration, and what worked for training — not medical nutrition advice."
          table="nutrition_logs"
          rows={logs}
          fields={LOG_FIELDS}
          revalidatePaths={[`${IM}/nutrition`]}
          createInSheet
          initialSheetOpen={openCreateLogs}
        />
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
        />
      )}
    </Tabs>
  );
}

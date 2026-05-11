"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import {
  toggleChecklistItem,
  seedRaceChecklist,
  upsertRow,
} from "@/app/actions/training";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { IM } from "@/lib/ironman-paths";

type Item = {
  id: string;
  section: string;
  title: string;
  checked: boolean;
  notes: string | null;
};

type Race = { id: string; name: string };

export function ChecklistsClient({
  races,
  raceId,
  items,
}: {
  races: Race[];
  raceId: string | null;
  items: Item[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  const grouped = items.reduce<Record<string, Item[]>>((acc, it) => {
    acc[it.section] = acc[it.section] ?? [];
    acc[it.section].push(it);
    return acc;
  }, {});

  function setRace(id: string) {
    router.push(`${IM}/checklists?race=${id}`);
  }

  function onToggle(id: string, checked: boolean) {
    start(async () => {
      try {
        await toggleChecklistItem(id, checked);
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed");
      }
    });
  }

  function seed() {
    if (!raceId) return;
    start(async () => {
      try {
        await seedRaceChecklist(raceId);
        toast.success("Starter checklist added — customize freely.");
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed");
      }
    });
  }

  function addCustomItem(form: FormData) {
    if (!raceId) return;
    const section = String(form.get("section") ?? "").trim();
    const title = String(form.get("title") ?? "").trim();
    if (!section || !title) {
      toast.error("Section and title required");
      return;
    }
    start(async () => {
      try {
        await upsertRow(
          "race_checklist_items",
          null,
          {
            race_id: raceId,
            section,
            title,
            checked: false,
            sort_order: items.length,
          },
          [`${IM}/checklists`],
        );
        toast.success("Item added");
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed");
      }
    });
  }

  if (!raceId || races.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">
        Add a race on the Race page first, then pick it here.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-sm font-medium">Race</label>
        <select
          className="border-input bg-background h-9 rounded-md border px-2 text-sm"
          value={raceId}
          onChange={(e) => setRace(e.target.value)}
        >
          {races.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <Button type="button" variant="secondary" size="sm" disabled={pending} onClick={seed}>
          Load starter checklist
        </Button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          addCustomItem(new FormData(e.currentTarget));
          e.currentTarget.reset();
        }}
        className="flex flex-wrap items-end gap-2 rounded-lg border p-3"
      >
        <div className="space-y-1">
          <label className="text-xs font-medium">Section</label>
          <Input name="section" placeholder="e.g. Bike gear" className="h-9 w-40" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium">Item</label>
          <Input name="title" placeholder="Item name" className="h-9 w-48" />
        </div>
        <Button type="submit" size="sm" disabled={pending}>
          Add item
        </Button>
      </form>

      {items.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No checklist items yet. Use “Load starter checklist” or add rows in the database / future editor.
        </p>
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([section, list]) => (
            <Card key={section}>
              <CardHeader>
                <CardTitle className="text-base">{section}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {list.map((it) => (
                  <label
                    key={it.id}
                    className="flex cursor-pointer items-start gap-3 text-sm"
                  >
                    <Checkbox
                      checked={it.checked}
                      onCheckedChange={(v) => onToggle(it.id, Boolean(v))}
                      className="mt-0.5"
                    />
                    <span
                      className={
                        it.checked ? "text-muted-foreground line-through" : ""
                      }
                    >
                      {it.title}
                    </span>
                  </label>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

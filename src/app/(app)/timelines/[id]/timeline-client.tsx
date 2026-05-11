"use client";

import * as React from "react";
import { format } from "date-fns";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { EmptyState } from "@/components/app/empty-state";

import {
  createTimelineItem,
  deleteTimelineItem,
} from "@/app/actions";

type Item = {
  id: string;
  item_date: string;
  title: string;
  description: string | null;
  category: string | null;
  source: string | null;
};

export function TimelineClient({
  timeline,
  initialItems,
}: {
  timeline: { id: string };
  initialItems: Item[];
}) {
  const [items, setItems] = React.useState(initialItems);
  const [open, setOpen] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  async function add(formData: FormData) {
    try {
      await createTimelineItem(timeline.id, {
        item_date: formData.get("item_date") as string,
        title: formData.get("title") as string,
        description: (formData.get("description") as string) || null,
        category: (formData.get("category") as string) || null,
        source: (formData.get("source") as string) || null,
      });
      toast.success("Item added");
      setOpen(false);
      setItems((p) =>
        [
          ...p,
          {
            id: crypto.randomUUID(),
            item_date: formData.get("item_date") as string,
            title: formData.get("title") as string,
            description: (formData.get("description") as string) || null,
            category: (formData.get("category") as string) || null,
            source: (formData.get("source") as string) || null,
          },
        ].sort((a, b) => a.item_date.localeCompare(b.item_date))
      );
    } catch {
      toast.error("Could not add");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" className="gap-2" onClick={() => setOpen(true)}>
          <Plus className="size-4" /> Add item
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No items yet"
          description="Add the first event to start your timeline."
        />
      ) : (
        <div className="relative space-y-3 pl-6 before:absolute before:left-2 before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-border">
          {items.map((it) => (
            <div key={it.id} className="relative">
              <span className="absolute -left-4 top-3 size-3 rounded-full bg-primary" />
              <Card>
                <CardContent className="space-y-1 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-medium text-muted-foreground">
                      {format(new Date(it.item_date), "MMM d, yyyy")}
                      {it.category ? ` · ${it.category}` : ""}
                    </div>
                    <Button size="icon-sm" variant="ghost" onClick={() => setConfirmDeleteId(it.id)}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                  <div className="text-sm font-semibold">{it.title}</div>
                  {it.description ? (
                    <p className="text-sm text-muted-foreground">{it.description}</p>
                  ) : null}
                  {it.source ? (
                    <p className="text-xs italic text-muted-foreground">{it.source}</p>
                  ) : null}
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add timeline item</DialogTitle>
          </DialogHeader>
          <form action={add} className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="item_date">Date</Label>
                <Input id="item_date" name="item_date" type="date" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Input id="category" name="category" placeholder="Tech / Politics" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" name="description" rows={2} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="source">Source</Label>
              <Input id="source" name="source" placeholder="Textbook Ch. 5" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Add</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirmDeleteId}
        onOpenChange={(v) => !v && setConfirmDeleteId(null)}
        title="Delete item?"
        onConfirm={async () => {
          if (!confirmDeleteId) return;
          await deleteTimelineItem(confirmDeleteId, timeline.id);
          setItems((p) => p.filter((i) => i.id !== confirmDeleteId));
          toast.success("Removed");
        }}
      />
    </div>
  );
}

"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ClassPicker } from "@/components/app/class-picker";

import { createDeck } from "@/app/actions";

export function CreateDeckDialog({
  classes,
}: {
  classes: { id: string; name: string; color: string | null }[];
}) {
  const [open, setOpen] = React.useState(false);
  const [classId, setClassId] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const sp = useSearchParams();

  React.useEffect(() => {
    if (sp.get("create") === "1") setOpen(true);
  }, [sp]);

  async function onSubmit(formData: FormData) {
    setPending(true);
    if (classId) formData.set("class_id", classId);
    try {
      await createDeck(formData);
      toast.success("Deck created");
      setOpen(false);
    } catch {
      toast.error("Could not create deck");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button onClick={() => setOpen(true)} size="sm" className="gap-2">
        <Plus className="size-4" /> New deck
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New flashcard deck</DialogTitle>
        </DialogHeader>
        <form action={onSubmit} className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" required placeholder="Bio — Cells" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={2} />
          </div>
          <div className="grid gap-2">
            <Label>Class</Label>
            <ClassPicker value={classId} onChange={setClassId} classes={classes} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Creating…" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

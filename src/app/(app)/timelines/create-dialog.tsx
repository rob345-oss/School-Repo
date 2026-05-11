"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ClassPicker } from "@/components/app/class-picker";

import { createTimeline } from "@/app/actions";

export function CreateTimelineDialog({
  classes,
}: {
  classes: { id: string; name: string; color: string | null }[];
}) {
  const [open, setOpen] = React.useState(false);
  const [classId, setClassId] = React.useState<string | null>(null);
  const [mode, setMode] = React.useState("history");
  const [pending, setPending] = React.useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    if (classId) formData.set("class_id", classId);
    formData.set("mode", mode);
    try {
      await createTimeline(formData);
      toast.success("Timeline created");
      setOpen(false);
    } catch {
      toast.error("Could not create");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button size="sm" className="gap-2" onClick={() => setOpen(true)}>
        <Plus className="size-4" /> New timeline
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New timeline</DialogTitle>
        </DialogHeader>
        <form action={onSubmit} className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" required placeholder="Industrial Revolution" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Mode</Label>
              <Select value={mode} onValueChange={(v) => v && setMode(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="history">History</SelectItem>
                  <SelectItem value="study">Study (exam prep)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="exam_date">Exam date (study mode)</Label>
              <Input id="exam_date" name="exam_date" type="date" />
            </div>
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

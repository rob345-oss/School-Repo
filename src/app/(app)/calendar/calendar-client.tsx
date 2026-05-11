"use client";

import * as React from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ClassPicker } from "@/components/app/class-picker";
import { ClassDot } from "@/components/app/colored-badge";
import { PageHeader } from "@/components/app/page-header";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { expandRecurrence } from "@/lib/recurrence";
import { cn } from "@/lib/utils";

import { createCalendarEvent, deleteCalendarEvent } from "@/app/actions";

type Event = {
  id: string;
  title: string;
  start_at: string;
  end_at: string;
  type: string;
  rrule: string | null;
  color: string | null;
  class_id: string | null;
  description: string | null;
  all_day: boolean;
};

export function CalendarClient({
  events,
  classes,
}: {
  events: Event[];
  classes: { id: string; name: string; color: string | null }[];
}) {
  const [cursor, setCursor] = React.useState(new Date());
  const [createOpen, setCreateOpen] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const sp = useSearchParams();
  const classMap = new Map(classes.map((c) => [c.id, c]));

  React.useEffect(() => {
    if (sp.get("create") === "1") setCreateOpen(true);
  }, [sp]);

  const monthStart = startOfMonth(cursor);
  const monthEnd = endOfMonth(cursor);
  const gridStart = startOfWeek(monthStart);
  const gridEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const expanded = React.useMemo(() => {
    const out: { id: string; start: Date; end: Date; ev: Event }[] = [];
    for (const e of events) {
      const occs = expandRecurrence(
        e.rrule,
        new Date(e.start_at),
        new Date(e.end_at),
        gridStart,
        gridEnd
      );
      for (const o of occs) {
        out.push({ id: e.id, ...o, ev: e });
      }
    }
    return out;
  }, [events, gridStart, gridEnd]);

  function eventsForDay(day: Date) {
    return expanded.filter((e) => isSameDay(e.start, day));
  }

  return (
    <div>
      <PageHeader
        title="Calendar"
        description="Assignments, exams, deadlines, and study sessions."
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon-sm" onClick={() => setCursor(subMonths(cursor, 1))}>
              <ChevronLeft className="size-4" />
            </Button>
            <span className="min-w-[140px] text-center text-sm font-medium">
              {format(cursor, "MMMM yyyy")}
            </span>
            <Button variant="outline" size="icon-sm" onClick={() => setCursor(addMonths(cursor, 1))}>
              <ChevronRight className="size-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCursor(new Date())}>
              Today
            </Button>
            <Button size="sm" className="gap-2" onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" /> New event
            </Button>
          </div>
        }
      />

      <Card>
        <CardContent className="p-0">
          <div className="grid grid-cols-7 border-b text-center text-xs font-medium uppercase text-muted-foreground">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-2">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((d) => {
              const dayEvents = eventsForDay(d);
              return (
                <div
                  key={d.toISOString()}
                  className={cn(
                    "min-h-24 border-b border-r p-1.5 text-xs md:min-h-28",
                    !isSameMonth(d, cursor) && "bg-muted/30 text-muted-foreground"
                  )}
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span
                      className={cn(
                        "inline-flex size-6 items-center justify-center rounded-full text-xs font-medium",
                        isToday(d) && "bg-primary text-primary-foreground"
                      )}
                    >
                      {format(d, "d")}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    {dayEvents.slice(0, 3).map((e) => {
                      const cls = classMap.get(e.ev.class_id ?? "");
                      const color = e.ev.color ?? cls?.color ?? "#94a3b8";
                      return (
                        <button
                          key={`${e.id}-${e.start.toISOString()}`}
                          onClick={() => setConfirmDeleteId(e.ev.id)}
                          className="flex w-full items-center gap-1 truncate rounded-md px-1 py-0.5 text-left transition-colors hover:bg-muted/60"
                        >
                          <span
                            className="size-1.5 shrink-0 rounded-full"
                            style={{ background: color }}
                          />
                          <span className="truncate">{e.ev.title}</span>
                        </button>
                      );
                    })}
                    {dayEvents.length > 3 ? (
                      <div className="text-[10px] text-muted-foreground">
                        +{dayEvents.length - 3} more
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <CreateEventDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        classes={classes}
      />
      <ConfirmDialog
        open={!!confirmDeleteId}
        onOpenChange={(v) => !v && setConfirmDeleteId(null)}
        title="Delete event?"
        onConfirm={async () => {
          if (!confirmDeleteId) return;
          await deleteCalendarEvent(confirmDeleteId);
          toast.success("Event deleted");
        }}
      />
    </div>
  );
}

function CreateEventDialog({
  open,
  onOpenChange,
  classes,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classes: { id: string; name: string; color: string | null }[];
}) {
  const [classId, setClassId] = React.useState<string | null>(null);
  const [type, setType] = React.useState("assignment");
  const [pending, setPending] = React.useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    if (classId) formData.set("class_id", classId);
    formData.set("type", type);
    const start = formData.get("start_at") as string;
    if (start && !formData.get("end_at")) {
      const startDate = new Date(start);
      const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);
      formData.set("end_at", endDate.toISOString());
    }
    try {
      await createCalendarEvent(formData);
      toast.success("Event added");
      onOpenChange(false);
    } catch {
      toast.error("Could not add event");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New event</DialogTitle>
        </DialogHeader>
        <form action={onSubmit} className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" required placeholder="Bio quiz" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="start_at">Start</Label>
              <Input id="start_at" name="start_at" type="datetime-local" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="end_at">End</Label>
              <Input id="end_at" name="end_at" type="datetime-local" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => v && setType(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="assignment">Assignment</SelectItem>
                  <SelectItem value="exam">Exam</SelectItem>
                  <SelectItem value="deadline">Deadline</SelectItem>
                  <SelectItem value="study">Study</SelectItem>
                  <SelectItem value="reminder">Reminder</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label>Class</Label>
              <ClassPicker
                value={classId}
                onChange={setClassId}
                classes={classes}
              />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="rrule">Recurrence (optional, RRULE)</Label>
            <Input id="rrule" name="rrule" placeholder="FREQ=WEEKLY;BYDAY=MO,WE" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Notes</Label>
            <Textarea id="description" name="description" rows={2} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Adding…" : "Add event"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

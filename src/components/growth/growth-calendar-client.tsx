"use client";

import * as React from "react";
import type {
  DateSelectArg,
  DatesSetArg,
  EventClickArg,
  EventDropArg,
  EventInput,
} from "@fullcalendar/core";
import type { EventResizeDoneArg } from "@fullcalendar/interaction";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import timeGridPlugin from "@fullcalendar/timegrid";
import FullCalendar from "@fullcalendar/react";
import {
  addDays,
  differenceInCalendarDays,
  endOfDay,
  endOfWeek,
  format,
  startOfDay,
  startOfWeek,
} from "date-fns";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  createPersonalCalendarEvent,
  deletePersonalCalendarEvent,
  updatePersonalCalendarEvent,
} from "@/app/(app)/growth/calendar/actions";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { GrowthPageHeader } from "@/components/growth/growth-page-header";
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
import { Textarea } from "@/components/ui/textarea";
import { expandRecurrence } from "@/lib/recurrence";
import { cn } from "@/lib/utils";

export type PersonalCalendarEventRow = {
  id: string;
  title: string;
  description: string | null;
  start_at: string;
  end_at: string;
  all_day: boolean;
  type: string;
  rrule: string | null;
  color: string | null;
};

const DEFAULT_EVENT_COLOR = "#0d9488";

const TYPE_OPTIONS = [
  { value: "personal", label: "Personal" },
  { value: "appointment", label: "Appointment" },
  { value: "focus", label: "Focus block" },
  { value: "reminder", label: "Reminder" },
  { value: "study", label: "Study / learning" },
  { value: "deadline", label: "Deadline" },
  { value: "assignment", label: "Assignment" },
  { value: "exam", label: "Exam" },
] as const;

function buildFcEvents(
  rows: PersonalCalendarEventRow[],
  rangeStart: Date,
  rangeEnd: Date,
): EventInput[] {
  const out: EventInput[] = [];
  for (const row of rows) {
    const start = new Date(row.start_at);
    const end = new Date(row.end_at);
    const occs = expandRecurrence(row.rrule, start, end, rangeStart, rangeEnd);
    for (const o of occs) {
      const id = `${row.id}:${o.start.getTime()}`;
      const color = row.color ?? DEFAULT_EVENT_COLOR;
      if (row.all_day) {
        const s0 = startOfDay(o.start);
        const e0 = startOfDay(o.end);
        let nDays = differenceInCalendarDays(e0, s0) + 1;
        if (nDays < 1) nDays = 1;
        const endExclusive = addDays(s0, nDays);
        out.push({
          id,
          title: row.title,
          allDay: true,
          start: format(s0, "yyyy-MM-dd"),
          end: format(endExclusive, "yyyy-MM-dd"),
          backgroundColor: color,
          borderColor: color,
          extendedProps: { master: row },
        });
      } else {
        out.push({
          id,
          title: row.title,
          allDay: false,
          start: o.start,
          end: o.end,
          backgroundColor: color,
          borderColor: color,
          extendedProps: { master: row },
        });
      }
    }
  }
  return out;
}

function toDatetimeLocalValue(d: Date) {
  return format(d, "yyyy-MM-dd'T'HH:mm");
}

function toDateInputValue(d: Date) {
  return format(startOfDay(d), "yyyy-MM-dd");
}

export function GrowthCalendarClient({
  events: rows,
  autoOpenCreate = false,
}: {
  events: PersonalCalendarEventRow[];
  autoOpenCreate?: boolean;
}) {
  const router = useRouter();
  const [fcRange, setFcRange] = React.useState<{ start: Date; end: Date }>(() => {
    const n = new Date();
    return {
      start: startOfWeek(n, { weekStartsOn: 0 }),
      end: endOfWeek(n, { weekStartsOn: 0 }),
    };
  });

  const fcEvents = React.useMemo(
    () => buildFcEvents(rows, fcRange.start, fcRange.end),
    [rows, fcRange.start, fcRange.end],
  );

  const onDatesSet = React.useCallback((arg: DatesSetArg) => {
    setFcRange({ start: arg.start, end: arg.end });
  }, []);

  const [dialogOpen, setDialogOpen] = React.useState(autoOpenCreate);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [editingBaseId, setEditingBaseId] = React.useState<string | null>(null);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [allDay, setAllDay] = React.useState(false);
  const [type, setType] = React.useState<string>("personal");
  const [color, setColor] = React.useState(DEFAULT_EVENT_COLOR);
  const [rrule, setRrule] = React.useState("");
  const [rrulePreset, setRrulePreset] = React.useState<string>("none");
  const [startLocal, setStartLocal] = React.useState(() => {
    if (!autoOpenCreate) return "";
    const s = new Date();
    s.setMinutes(0, 0, 0);
    return toDatetimeLocalValue(s);
  });
  const [endLocal, setEndLocal] = React.useState(() => {
    if (!autoOpenCreate) return "";
    const s = new Date();
    s.setMinutes(0, 0, 0);
    return toDatetimeLocalValue(new Date(s.getTime() + 60 * 60 * 1000));
  });

  function openNewEvent() {
    setEditingBaseId(null);
    setTitle("");
    setDescription("");
    setAllDay(false);
    setType("personal");
    setColor(DEFAULT_EVENT_COLOR);
    setRrule("");
    setRrulePreset("none");
    const s = new Date();
    s.setMinutes(0, 0, 0);
    const e = new Date(s.getTime() + 60 * 60 * 1000);
    setStartLocal(toDatetimeLocalValue(s));
    setEndLocal(toDatetimeLocalValue(e));
    setDialogOpen(true);
  }

  function openCreateFromSelect(arg: DateSelectArg) {
    setEditingBaseId(null);
    setTitle("");
    setDescription("");
    setAllDay(arg.allDay);
    setType("personal");
    setColor(DEFAULT_EVENT_COLOR);
    setRrule("");
    setRrulePreset("none");
    if (arg.allDay) {
      const endExclusive = arg.end ?? addDays(arg.start, 1);
      const endInclusive = addDays(endExclusive, -1);
      setStartLocal(format(arg.start, "yyyy-MM-dd"));
      setEndLocal(format(endInclusive, "yyyy-MM-dd"));
    } else {
      setStartLocal(toDatetimeLocalValue(arg.start));
      const end = arg.end ?? new Date(arg.start.getTime() + 60 * 60 * 1000);
      setEndLocal(toDatetimeLocalValue(end));
    }
    setDialogOpen(true);
  }

  function openEdit(row: PersonalCalendarEventRow) {
    setEditingBaseId(row.id);
    setTitle(row.title);
    setDescription(row.description ?? "");
    setAllDay(row.all_day);
    setType(row.type);
    setColor(row.color ?? DEFAULT_EVENT_COLOR);
    const r = row.rrule ?? "";
    setRrule(r);
    if (!r) setRrulePreset("none");
    else if (r.includes("FREQ=DAILY") && !r.includes("BYDAY")) setRrulePreset("daily");
    else if (r.includes("BYDAY=MO,TU,WE,TH,FR")) setRrulePreset("weekdays");
    else if (r.includes("FREQ=WEEKLY")) setRrulePreset("weekly");
    else setRrulePreset("custom");
    const s = new Date(row.start_at);
    const e = new Date(row.end_at);
    if (row.all_day) {
      setStartLocal(toDateInputValue(s));
      setEndLocal(toDateInputValue(e));
    } else {
      setStartLocal(toDatetimeLocalValue(s));
      setEndLocal(toDatetimeLocalValue(e));
    }
    setDialogOpen(true);
  }

  function applyRrulePreset(preset: string) {
    setRrulePreset(preset);
    if (preset === "none") setRrule("");
    else if (preset === "daily") setRrule("FREQ=DAILY");
    else if (preset === "weekly") setRrule("FREQ=WEEKLY");
    else if (preset === "weekdays") setRrule("FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR");
  }

  async function submitSave() {
    const t = title.trim();
    if (!t) {
      toast.error("Add a title");
      return;
    }
    let startIso: string;
    let endIso: string;
    if (allDay) {
      const sd = new Date(`${startLocal}T12:00:00`);
      const ed = new Date(`${endLocal}T12:00:00`);
      if (ed < sd) {
        toast.error("End date must be on or after start");
        return;
      }
      startIso = startOfDay(sd).toISOString();
      endIso = endOfDay(ed).toISOString();
    } else {
      const s = new Date(startLocal);
      const e = new Date(endLocal);
      if (!(s instanceof Date) || Number.isNaN(s.getTime())) {
        toast.error("Invalid start time");
        return;
      }
      if (!(e instanceof Date) || Number.isNaN(e.getTime()) || e <= s) {
        toast.error("End must be after start");
        return;
      }
      startIso = s.toISOString();
      endIso = e.toISOString();
    }
    const rruleVal = rrulePreset === "none" ? null : rrule.trim() || null;
    setPending(true);
    try {
      if (editingBaseId) {
        await updatePersonalCalendarEvent({
          id: editingBaseId,
          title: t,
          description: description.trim() || null,
          start_at: startIso,
          end_at: endIso,
          all_day: allDay,
          type,
          rrule: rruleVal,
          color: color.trim() || null,
        });
        toast.success("Event updated");
      } else {
        await createPersonalCalendarEvent({
          title: t,
          description: description.trim() || null,
          start_at: startIso,
          end_at: endIso,
          all_day: allDay,
          type,
          rrule: rruleVal,
          color: color.trim() || null,
        });
        toast.success("Event created");
      }
      setDialogOpen(false);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save");
    } finally {
      setPending(false);
    }
  }

  async function confirmDelete() {
    if (!editingBaseId) return;
    setPending(true);
    try {
      await deletePersonalCalendarEvent(editingBaseId);
      toast.success("Event deleted");
      setDeleteOpen(false);
      setDialogOpen(false);
      setEditingBaseId(null);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete");
    } finally {
      setPending(false);
    }
  }

  async function onEventDrop(info: EventDropArg) {
    const master = info.event.extendedProps.master as PersonalCalendarEventRow;
    if (!master) {
      info.revert();
      return;
    }
    const ns = info.event.start;
    const os = info.oldEvent.start;
    const ne = info.event.end;
    const oe = info.oldEvent.end;
    if (!ns || !os) {
      info.revert();
      return;
    }
    const origStart = new Date(master.start_at).getTime();
    const origEnd = new Date(master.end_at).getTime();
    const dS = ns.getTime() - os.getTime();
    const dE = (ne?.getTime() ?? ns.getTime()) - (oe?.getTime() ?? os.getTime());
    try {
      await updatePersonalCalendarEvent({
        id: master.id,
        start_at: new Date(origStart + dS).toISOString(),
        end_at: new Date(origEnd + dE).toISOString(),
      });
      toast.success("Event moved");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not move");
      info.revert();
    }
  }

  async function onEventResize(info: EventResizeDoneArg) {
    const master = info.event.extendedProps.master as PersonalCalendarEventRow;
    if (!master) {
      info.revert();
      return;
    }
    const ns = info.event.start;
    const os = info.oldEvent.start;
    const ne = info.event.end;
    const oe = info.oldEvent.end;
    if (!ns || !os || !ne || !oe) {
      info.revert();
      return;
    }
    const origStart = new Date(master.start_at).getTime();
    const origEnd = new Date(master.end_at).getTime();
    const dS = ns.getTime() - os.getTime();
    const dE = ne.getTime() - oe.getTime();
    try {
      await updatePersonalCalendarEvent({
        id: master.id,
        start_at: new Date(origStart + dS).toISOString(),
        end_at: new Date(origEnd + dE).toISOString(),
      });
      toast.success("Event updated");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not resize");
      info.revert();
    }
  }

  function onEventClick(info: EventClickArg) {
    info.jsEvent.preventDefault();
    const master = info.event.extendedProps.master as PersonalCalendarEventRow;
    if (master) openEdit(master);
  }

  return (
    <div className="space-y-8">
      <GrowthPageHeader
        eyebrow="Growth OS"
        title="Personal calendar"
        description={
          <>
            Personal events only (nothing tied to a school class). Drag and resize to
            reschedule. Recurring series use one rule for all occurrences — moving or
            resizing shifts the whole series.
          </>
        }
        actions={
          <Button
            type="button"
            className="rounded-full bg-[var(--growth-ring)] px-4 text-white hover:bg-[var(--growth-ring)]/90"
            onClick={openNewEvent}
          >
            New event
          </Button>
        }
      />

      <div className="growth-calendar-fc fc-wrapper min-h-[720px] rounded-2xl border border-[var(--growth-surface-border)] bg-[var(--growth-surface)] p-2 text-sm shadow-sm">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          slotMinTime="05:00:00"
          slotMaxTime="23:59:00"
          scrollTime="08:00:00"
          editable
          selectable
          selectMirror
          dayMaxEvents
          height="auto"
          events={fcEvents}
          datesSet={onDatesSet}
          select={openCreateFromSelect}
          eventClick={onEventClick}
          eventDrop={onEventDrop}
          eventResize={onEventResize}
          eventDurationEditable
          eventStartEditable
          nowIndicator
        />
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-[var(--growth-surface-border)] bg-[var(--growth-surface)] text-[var(--growth-ink)]">
          <DialogHeader>
            <DialogTitle>{editingBaseId ? "Edit event" : "New event"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-1">
            <div className="grid gap-2">
              <Label htmlFor="gcal-title">Title</Label>
              <Input
                id="gcal-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Dentist, deep work, birthday dinner…"
                className="border-[var(--growth-surface-border)] bg-white/80 dark:bg-black/20"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={allDay}
                onChange={(e) => {
                  const v = e.target.checked;
                  if (v) {
                    try {
                      const s = startLocal.includes("T")
                        ? new Date(startLocal)
                        : new Date(`${startLocal}T12:00:00`);
                      const en = endLocal.includes("T")
                        ? new Date(endLocal)
                        : new Date(`${endLocal}T12:00:00`);
                      setStartLocal(toDateInputValue(s));
                      setEndLocal(toDateInputValue(en < s ? s : en));
                    } catch {
                      const n = new Date();
                      setStartLocal(toDateInputValue(n));
                      setEndLocal(toDateInputValue(n));
                    }
                  } else {
                    try {
                      const s = new Date(`${startLocal}T09:00:00`);
                      const en = new Date(s.getTime() + 60 * 60 * 1000);
                      setStartLocal(toDatetimeLocalValue(s));
                      setEndLocal(toDatetimeLocalValue(en));
                    } catch {
                      const n = new Date();
                      n.setMinutes(0, 0, 0);
                      setStartLocal(toDatetimeLocalValue(n));
                      setEndLocal(toDatetimeLocalValue(new Date(n.getTime() + 3600000)));
                    }
                  }
                  setAllDay(v);
                }}
                className="rounded border-[var(--growth-surface-border)]"
              />
              All day
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="gcal-start">Start</Label>
                <Input
                  id="gcal-start"
                  type={allDay ? "date" : "datetime-local"}
                  value={startLocal}
                  onChange={(e) => setStartLocal(e.target.value)}
                  className="border-[var(--growth-surface-border)] bg-white/80 dark:bg-black/20"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="gcal-end">End</Label>
                <Input
                  id="gcal-end"
                  type={allDay ? "date" : "datetime-local"}
                  value={endLocal}
                  onChange={(e) => setEndLocal(e.target.value)}
                  className="border-[var(--growth-surface-border)] bg-white/80 dark:bg-black/20"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => v && setType(v)}>
                <SelectTrigger className="border-[var(--growth-surface-border)] bg-white/80 dark:bg-black/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TYPE_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="gcal-color">Color</Label>
              <Input
                id="gcal-color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10 w-full min-w-0 cursor-pointer border-[var(--growth-surface-border)] bg-white/80 px-1 dark:bg-black/20"
              />
            </div>
            <div className="grid gap-2">
              <Label>Repeat</Label>
              <Select
                value={rrulePreset}
                onValueChange={(v) => {
                  if (!v) return;
                  applyRrulePreset(v);
                }}
              >
                <SelectTrigger className="border-[var(--growth-surface-border)] bg-white/80 dark:bg-black/20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Does not repeat</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="weekdays">Weekdays</SelectItem>
                  <SelectItem value="custom">Custom (RRULE)</SelectItem>
                </SelectContent>
              </Select>
              {rrulePreset === "custom" ? (
                <Input
                  value={rrule}
                  onChange={(e) => setRrule(e.target.value)}
                  placeholder="FREQ=WEEKLY;BYDAY=MO,WE"
                  className="border-[var(--growth-surface-border)] bg-white/80 font-mono text-xs dark:bg-black/20"
                />
              ) : null}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="gcal-desc">Notes</Label>
              <Textarea
                id="gcal-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="border-[var(--growth-surface-border)] bg-white/80 dark:bg-black/20"
              />
            </div>
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
            <div>
              {editingBaseId ? (
                <Button
                  type="button"
                  variant="outline"
                  className="border-red-200 text-red-700 hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40"
                  onClick={() => setDeleteOpen(true)}
                >
                  Delete
                </Button>
              ) : (
                <span />
              )}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                type="button"
                className={cn(
                  "bg-[var(--growth-ring)] text-white hover:bg-[var(--growth-ring)]/90",
                )}
                disabled={pending}
                onClick={() => void submitSave()}
              >
                {pending ? "Saving…" : editingBaseId ? "Save" : "Create"}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this event?"
        description="Recurring events are removed entirely (all future occurrences)."
        onConfirm={() => confirmDelete()}
      />
    </div>
  );
}

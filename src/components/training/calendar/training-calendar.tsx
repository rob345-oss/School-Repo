"use client";

import type { EventDropArg } from "@fullcalendar/core";
import interactionPlugin from "@fullcalendar/interaction";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import FullCalendar from "@fullcalendar/react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { toast } from "sonner";

import { rescheduleWorkout } from "@/app/actions/training";
import { IM } from "@/lib/ironman-paths";

type WorkoutRow = {
  id: string;
  sport_type: string;
  scheduled_date: string;
  start_time: string | null;
  status: string;
  planned_duration_minutes: number | null;
  notes: string | null;
};

function pad(n: number) {
  return n.toString().padStart(2, "0");
}

function eventFromWorkout(w: WorkoutRow) {
  const date = w.scheduled_date;
  let start: Date;
  if (w.start_time) {
    const [hh, mm] = w.start_time.slice(0, 5).split(":").map(Number);
    start = new Date(`${date}T${pad(hh ?? 0)}:${pad(mm ?? 0)}:00`);
  } else {
    start = new Date(`${date}T08:00:00`);
  }
  const dur = w.planned_duration_minutes ?? 60;
  const end = new Date(start.getTime() + dur * 60 * 1000);
  return {
    id: w.id,
    title: `${w.sport_type} · ${w.status}`,
    start,
    end,
    extendedProps: { workout: w },
  };
}

export function TrainingCalendar({ workouts }: { workouts: WorkoutRow[] }) {
  const router = useRouter();
  const events = useMemo(() => workouts.map(eventFromWorkout), [workouts]);

  async function onDrop(info: EventDropArg) {
    const w = info.event.extendedProps.workout as WorkoutRow;
    const start = info.event.start;
    if (!start) return;
    const dateStr = `${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`;
    const timeStr = `${pad(start.getHours())}:${pad(start.getMinutes())}:00`;
    try {
      await rescheduleWorkout(w.id, dateStr, timeStr);
      toast.success("Workout rescheduled");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not move workout");
      info.revert();
    }
  }

  return (
    <div className="fc-wrapper min-h-[640px] rounded-lg border bg-card p-2 text-sm">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,timeGridWeek",
        }}
        slotMinTime="05:00:00"
        slotMaxTime="22:00:00"
        editable
        events={events}
        eventDrop={onDrop}
        eventClick={(info) => {
          router.push(`${IM}/workouts/${info.event.id}`);
        }}
        height="auto"
      />
    </div>
  );
}

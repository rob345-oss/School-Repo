"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { applyTrainingWeekToCalendar } from "@/app/actions/training";
import { Button } from "@/components/ui/button";

export function ApplyWeekButton({ weekId }: { weekId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <Button
      type="button"
      size="sm"
      variant="secondary"
      disabled={pending}
      onClick={() => {
        start(async () => {
          try {
            await applyTrainingWeekToCalendar(weekId);
            toast.success("Planned sessions added to calendar (planned workouts).");
            router.refresh();
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Failed");
          }
        });
      }}
    >
      Apply week to calendar
    </Button>
  );
}

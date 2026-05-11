"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { addDays, format } from "date-fns";

import { duplicateWorkout } from "@/app/actions/training";
import { Button } from "@/components/ui/button";

export function DuplicateWorkoutButton({
  id,
  scheduledDate,
}: {
  id: string;
  scheduledDate: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function run() {
    setLoading(true);
    const next = format(addDays(new Date(scheduledDate + "T12:00:00"), 1), "yyyy-MM-dd");
    try {
      await duplicateWorkout(id, next);
      toast.success("Duplicated for tomorrow");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button type="button" variant="secondary" disabled={loading} onClick={run}>
      Duplicate (+1 day)
    </Button>
  );
}

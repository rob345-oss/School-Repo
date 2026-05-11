"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { deleteWorkout } from "@/app/actions/training";
import { Button } from "@/components/ui/button";
import { IM } from "@/lib/ironman-paths";

export function DeleteWorkoutButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function run() {
    if (!confirm("Delete this workout permanently?")) return;
    setLoading(true);
    try {
      await deleteWorkout(id);
      toast.success("Deleted");
      router.push(`${IM}/calendar`);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button type="button" variant="destructive" disabled={loading} onClick={run}>
      Delete
    </Button>
  );
}

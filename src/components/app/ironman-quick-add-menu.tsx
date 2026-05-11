"use client";

import { useRouter } from "next/navigation";
import {
  Bike,
  ChevronDown,
  FileText,
  Plus,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { IM } from "@/lib/ironman-paths";

export function IronmanQuickAddMenu() {
  const router = useRouter();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          buttonVariants({ variant: "secondary", size: "sm" }),
          "gap-1.5 rounded-full border-[var(--im-surface-border)] bg-[var(--im-surface)] text-[var(--im-ink)] shadow-sm backdrop-blur-sm hover:bg-[var(--im-surface)] data-popup-open:bg-[var(--im-surface)]",
        )}
      >
        <Plus className="size-4" />
        Quick add
        <ChevronDown className="size-3.5 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuLabel>Training</DropdownMenuLabel>
        <DropdownMenuItem
          onClick={() => router.push(`${IM}/workouts/new`)}
          className="gap-2"
        >
          <Bike className="size-4" />
          Log workout
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => router.push(`${IM}/notes?new=1`)}
          className="gap-2"
        >
          <FileText className="size-4" />
          Note or coach question
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => router.push(`${IM}/gear?new=1`)}
          className="gap-2"
        >
          <ShoppingBag className="size-4" />
          Gear item
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => router.push(`${IM}/nutrition?new=1`)}
          className="gap-2"
        >
          <UtensilsCrossed className="size-4" />
          Nutrition log entry
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

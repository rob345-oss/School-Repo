"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { navForMode, type NavItem } from "@/components/app/app-sidebar";
import { cn } from "@/lib/utils";
import { useAppModeStore } from "@/store/app-mode-store";

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const mode = useAppModeStore((s) => s.mode);
  const { main, extra } = navForMode(mode);
  const allNav = [...main, ...extra];

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Command palette"
      description="Jump to a page"
        className={cn(
        mode === "growth" &&
          "growth-os-root border-[var(--growth-surface-border)] bg-[var(--growth-surface)] shadow-2xl shadow-teal-900/10 backdrop-blur-xl dark:shadow-teal-950/30",
        mode === "ironman" &&
          "ironman-cc-root border-[var(--im-surface-border)] bg-[var(--im-surface)] shadow-2xl shadow-orange-900/10 backdrop-blur-xl dark:shadow-orange-950/25",
      )}
    >
      <Command
        className={cn(
          mode === "growth" && "bg-transparent text-[var(--growth-ink)]",
          mode === "ironman" && "bg-transparent text-[var(--im-ink)]",
        )}
      >
        <CommandInput
          placeholder={
            mode === "growth"
              ? "Jump to a Growth OS page…"
              : mode === "ironman"
                ? "Jump to Ironman Command Center…"
                : "Jump to page or search your school repo…"
          }
        />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>
          <CommandGroup heading="Pages">
            {allNav.map((item: NavItem) => {
              const Icon = item.icon;
              return (
                <CommandItem
                  key={item.href}
                  value={`${item.label} ${item.href}`}
                  onSelect={() => {
                    router.push(item.href);
                    onOpenChange(false);
                  }}
                >
                  <Icon className="size-4" />
                  {item.label}
                </CommandItem>
              );
            })}
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>
  );
}

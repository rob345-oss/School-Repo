"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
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
import { appWorkspaceModeFromPathname } from "@/lib/workspace-from-path";
import { cn } from "@/lib/utils";

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const navMode = appWorkspaceModeFromPathname(pathname);
  const { main, extra } = navForMode(navMode);
  const allNav = [...main, ...extra];

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Command palette"
      description="Jump to a page"
        className={cn(
        navMode === "growth" &&
          "growth-os-root border-[var(--growth-surface-border)] bg-[var(--growth-surface)] shadow-2xl shadow-teal-900/10 backdrop-blur-xl dark:shadow-teal-950/30",
        navMode === "ironman" &&
          "ironman-cc-root border-[var(--im-surface-border)] bg-[var(--im-surface)] shadow-2xl shadow-orange-900/10 backdrop-blur-xl dark:shadow-orange-950/25",
        navMode === "finance" &&
          "finance-os-root border-[var(--fin-surface-border)] bg-[var(--fin-surface)] shadow-2xl shadow-indigo-900/10 backdrop-blur-xl dark:shadow-indigo-950/30",
      )}
    >
      <Command
        className={cn(
          navMode === "growth" && "bg-transparent text-[var(--growth-ink)]",
          navMode === "ironman" && "bg-transparent text-[var(--im-ink)]",
          navMode === "finance" && "bg-transparent text-[var(--fin-ink)]",
        )}
      >
        <CommandInput
          placeholder={
            navMode === "growth"
              ? "Jump to a Growth OS page…"
              : navMode === "ironman"
                ? "Jump to Ironman Command Center…"
                : navMode === "finance"
                  ? "Jump to Personal Finance OS…"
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

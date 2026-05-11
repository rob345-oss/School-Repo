"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "@teispace/next-themes";
import { Menu, Moon, Search, Sun, Plus } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { AppSidebar } from "@/components/app/app-sidebar";
import { CommandPalette } from "@/components/app/command-palette";
import { IronmanQuickAddMenu } from "@/components/app/ironman-quick-add-menu";
import { useAppModeStore } from "@/store/app-mode-store";

function WorkspaceSwitcher({
  growthChrome,
  ironmanChrome,
}: {
  growthChrome: boolean;
  ironmanChrome: boolean;
}) {
  const mode = useAppModeStore((s) => s.mode);
  const setMode = useAppModeStore((s) => s.setMode);
  const router = useRouter();

  const pillSurface =
    growthChrome || ironmanChrome ? "rounded-full" : "rounded-lg";
  const pillBorder = growthChrome
    ? "border-[var(--growth-surface-border)] bg-[var(--growth-surface)]"
    : ironmanChrome
      ? "border-[var(--im-surface-border)] bg-[var(--im-surface)]"
      : "border border-border bg-muted/40";

  return (
    <div
      className={cn(
        "flex max-w-[100vw] shrink-0 flex-wrap items-center gap-0.5 border p-0.5 text-[11px] font-semibold shadow-sm backdrop-blur-md transition-all sm:text-xs",
        pillSurface,
        pillBorder,
      )}
      role="group"
      aria-label="Workspace"
    >
      <button
        type="button"
        className={cn(
          "px-2 py-1.5 transition-all sm:px-2.5",
          growthChrome || ironmanChrome ? "rounded-full" : "rounded-md",
          mode === "school"
            ? growthChrome
              ? "bg-[var(--growth-ink)] text-white shadow-md dark:bg-white dark:text-[var(--growth-ink)]"
              : ironmanChrome
                ? "bg-[var(--im-ink)] text-white shadow-md dark:bg-white dark:text-[var(--im-ink)]"
                : "bg-background text-foreground shadow-sm"
            : growthChrome
              ? "text-[var(--growth-ink-muted)] hover:text-[var(--growth-ink)]"
              : ironmanChrome
                ? "text-[var(--im-ink-muted)] hover:text-[var(--im-ink)]"
                : "text-muted-foreground hover:text-foreground",
        )}
        onClick={() => {
          setMode("school");
          router.push("/dashboard");
        }}
      >
        School
      </button>
      <button
        type="button"
        className={cn(
          "px-2 py-1.5 transition-all sm:px-2.5",
          growthChrome || ironmanChrome ? "rounded-full" : "rounded-md",
          mode === "growth"
            ? growthChrome
              ? "bg-gradient-to-r from-emerald-500/90 to-teal-600/90 text-white shadow-md shadow-teal-500/20"
              : ironmanChrome
                ? "bg-gradient-to-r from-emerald-500/90 to-teal-600/90 text-white shadow-md shadow-teal-500/25"
                : "bg-background text-foreground shadow-sm"
            : growthChrome
              ? "text-[var(--growth-ink-muted)] hover:text-[var(--growth-ink)]"
              : ironmanChrome
                ? "text-[var(--im-ink-muted)] hover:text-[var(--im-ink)]"
                : "text-muted-foreground hover:text-foreground",
        )}
        onClick={() => {
          setMode("growth");
          router.push("/growth");
        }}
      >
        Growth OS
      </button>
      <button
        type="button"
        className={cn(
          "px-2 py-1.5 transition-all sm:px-2.5",
          growthChrome || ironmanChrome ? "rounded-full" : "rounded-md",
          mode === "ironman"
            ? growthChrome || ironmanChrome
              ? "bg-gradient-to-r from-orange-500/92 to-amber-600/92 text-white shadow-md shadow-orange-500/25"
              : "bg-background text-foreground shadow-sm"
            : growthChrome
              ? "text-[var(--growth-ink-muted)] hover:text-[var(--growth-ink)]"
              : ironmanChrome
                ? "text-[var(--im-ink-muted)] hover:text-[var(--im-ink)]"
                : "text-muted-foreground hover:text-foreground",
        )}
        onClick={() => {
          setMode("ironman");
          router.push("/ironman");
        }}
      >
        Ironman
      </button>
    </div>
  );
}

export function AppHeader({
  currentPath,
}: {
  currentPath: string;
}) {
  const growthChrome = currentPath.startsWith("/growth");
  const ironmanChrome = currentPath.startsWith("/ironman");
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen(true);
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 flex h-14 items-center gap-2 border-b px-3 backdrop-blur-xl md:px-4",
          growthChrome &&
            "growth-header growth-os-root h-[3.25rem] border-[var(--growth-surface-border)]",
          ironmanChrome &&
            "ironman-header ironman-cc-root h-[3.25rem] border-[var(--im-surface-border)]",
          !growthChrome && !ironmanChrome && "bg-background/80",
        )}
      >
        <Button
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="size-4" />
        </Button>
        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetContent side="left" className="w-72 p-0">
            <AppSidebar currentPath={currentPath} mobile />
          </SheetContent>
        </Sheet>

        <WorkspaceSwitcher
          growthChrome={growthChrome}
          ironmanChrome={ironmanChrome}
        />

        <div className="relative hidden max-w-md flex-1 md:block">
          <Search
            className={cn(
              "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2",
              growthChrome
                ? "text-[var(--growth-ink-muted)]"
                : ironmanChrome
                  ? "text-[var(--im-ink-muted)]"
                  : "text-muted-foreground",
            )}
          />
          <Input
            readOnly
            onClick={() => setCmdOpen(true)}
            placeholder="Search or jump to… (⌘K)"
            className={cn(
              "h-9 cursor-pointer pl-9",
              growthChrome &&
                "rounded-full border-[var(--growth-surface-border)] bg-[var(--growth-surface)] text-[var(--growth-ink)] placeholder:text-[var(--growth-ink-muted)]",
              ironmanChrome &&
                "rounded-full border-[var(--im-surface-border)] bg-[var(--im-surface)] text-[var(--im-ink)] placeholder:text-[var(--im-ink-muted)]",
            )}
          />
        </div>

        <Button
          variant="outline"
          size="sm"
          className="md:hidden"
          onClick={() => setCmdOpen(true)}
        >
          <Search className="size-4" />
        </Button>

        <div className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() =>
              setTheme(resolvedTheme === "dark" ? "light" : "dark")
            }
            aria-label="Toggle theme"
            disabled={!mounted}
          >
            {mounted && resolvedTheme === "dark" ? (
              <Sun className="size-4" />
            ) : (
              <Moon className="size-4" />
            )}
          </Button>
          {ironmanChrome ? (
            <div className="flex items-center">
              <IronmanQuickAddMenu />
            </div>
          ) : (
            <Link
              href={growthChrome ? "/growth/capture" : "/notes/new"}
              className={cn(
                buttonVariants({ variant: "secondary", size: "sm" }),
                "hidden gap-2 sm:inline-flex",
                growthChrome &&
                  "rounded-full border-[var(--growth-surface-border)] bg-[var(--growth-surface)] text-[var(--growth-ink)] shadow-sm backdrop-blur-sm hover:bg-[var(--growth-surface)]",
              )}
            >
              <Plus className="size-4" />
              {growthChrome ? "Capture" : "Quick note"}
            </Link>
          )}
        </div>
      </header>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
    </>
  );
}

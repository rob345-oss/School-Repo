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
import {
  type WorkspaceChrome,
  workspaceChromeFromPathname,
} from "@/lib/workspace-from-path";
import { useAppModeStore } from "@/store/app-mode-store";

function WorkspaceSwitcher({ chrome }: { chrome: WorkspaceChrome }) {
  const setMode = useAppModeStore((s) => s.setMode);
  const router = useRouter();

  const pillSurface =
    chrome !== "default" ? "rounded-full" : "rounded-lg";
  const pillBorder =
    chrome === "growth"
      ? "border-[var(--growth-surface-border)] bg-[var(--growth-surface)]"
      : chrome === "ironman"
        ? "border-[var(--im-surface-border)] bg-[var(--im-surface)]"
        : chrome === "finance"
          ? "border-[var(--fin-surface-border)] bg-[var(--fin-surface)]"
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
        suppressHydrationWarning
        className={cn(
          "px-2 py-1.5 transition-all sm:px-2.5",
          chrome !== "default" ? "rounded-full" : "rounded-md",
          chrome === "default"
            ? "bg-background text-foreground shadow-sm"
            : chrome === "growth"
              ? "text-[var(--growth-ink-muted)] hover:text-[var(--growth-ink)]"
              : chrome === "ironman"
                ? "text-[var(--im-ink-muted)] hover:text-[var(--im-ink)]"
                : chrome === "finance"
                  ? "text-[var(--fin-ink-muted)] hover:text-[var(--fin-ink)]"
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
        suppressHydrationWarning
        className={cn(
          "px-2 py-1.5 transition-all sm:px-2.5",
          chrome !== "default" ? "rounded-full" : "rounded-md",
          chrome === "growth"
            ? "bg-gradient-to-r from-emerald-500/90 to-teal-600/90 text-white shadow-md shadow-teal-500/20"
            : chrome === "ironman"
              ? "text-[var(--im-ink-muted)] hover:text-[var(--im-ink)]"
              : chrome === "finance"
                ? "text-[var(--fin-ink-muted)] hover:text-[var(--fin-ink)]"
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
        suppressHydrationWarning
        className={cn(
          "px-2 py-1.5 transition-all sm:px-2.5",
          chrome !== "default" ? "rounded-full" : "rounded-md",
          chrome === "ironman"
            ? "bg-gradient-to-r from-orange-500/92 to-amber-600/92 text-white shadow-md shadow-orange-500/25"
            : chrome === "growth"
              ? "text-[var(--growth-ink-muted)] hover:text-[var(--growth-ink)]"
              : chrome === "finance"
                ? "text-[var(--fin-ink-muted)] hover:text-[var(--fin-ink)]"
                : "text-muted-foreground hover:text-foreground",
        )}
        onClick={() => {
          setMode("ironman");
          router.push("/ironman");
        }}
      >
        Ironman
      </button>
      <button
        type="button"
        suppressHydrationWarning
        className={cn(
          "px-2 py-1.5 transition-all sm:px-2.5",
          chrome !== "default" ? "rounded-full" : "rounded-md",
          chrome === "finance"
            ? "bg-gradient-to-r from-indigo-500/92 to-violet-600/92 text-white shadow-md shadow-indigo-500/25"
            : chrome === "growth"
              ? "text-[var(--growth-ink-muted)] hover:text-[var(--growth-ink)]"
              : chrome === "ironman"
                ? "text-[var(--im-ink-muted)] hover:text-[var(--im-ink)]"
                : "text-muted-foreground hover:text-foreground",
        )}
        onClick={() => {
          setMode("finance");
          router.push("/finance");
        }}
      >
        Finance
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
  const financeChrome = currentPath.startsWith("/finance");
  const workspaceChrome = workspaceChromeFromPathname(currentPath);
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
          financeChrome &&
            "finance-header finance-os-root h-[3.25rem] border-[var(--fin-surface-border)]",
          !growthChrome && !ironmanChrome && !financeChrome && "bg-background/80",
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

        <WorkspaceSwitcher chrome={workspaceChrome} />

        <div className="relative hidden max-w-md flex-1 md:block">
          <Search
            className={cn(
              "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2",
              growthChrome
                ? "text-[var(--growth-ink-muted)]"
                : ironmanChrome
                  ? "text-[var(--im-ink-muted)]"
                  : financeChrome
                    ? "text-[var(--fin-ink-muted)]"
                    : "text-muted-foreground",
            )}
          />
          <Input
            readOnly
            suppressHydrationWarning
            onClick={() => setCmdOpen(true)}
            placeholder="Search or jump to… (⌘K)"
            className={cn(
              "h-9 cursor-pointer pl-9",
              growthChrome &&
                "rounded-full border-[var(--growth-surface-border)] bg-[var(--growth-surface)] text-[var(--growth-ink)] placeholder:text-[var(--growth-ink-muted)]",
              ironmanChrome &&
                "rounded-full border-[var(--im-surface-border)] bg-[var(--im-surface)] text-[var(--im-ink)] placeholder:text-[var(--im-ink-muted)]",
              financeChrome &&
                "rounded-full border-[var(--fin-surface-border)] bg-[var(--fin-surface)] text-[var(--fin-ink)] placeholder:text-[var(--fin-ink-muted)]",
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
          ) : financeChrome ? (
            <Link
              href="/finance/transactions?create=1"
              className={cn(
                buttonVariants({ variant: "secondary", size: "sm" }),
                "hidden gap-2 sm:inline-flex rounded-full border-[var(--fin-surface-border)] bg-[var(--fin-surface)] text-[var(--fin-ink)] shadow-sm backdrop-blur-sm hover:bg-[var(--fin-surface)]",
              )}
            >
              <Plus className="size-4" />
              Add transaction
            </Link>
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

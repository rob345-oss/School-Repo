"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";
import { Plus, StickyNote, ListTodo, Calendar, BookOpen, Link2, Layers } from "lucide-react";

import { AppSidebar } from "@/components/app/app-sidebar";
import { AppHeader } from "@/components/app/app-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAppModeStore } from "@/store/app-mode-store";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const setMode = useAppModeStore((s) => s.setMode);

  React.useEffect(() => {
    void useAppModeStore.persist.rehydrate();
  }, []);

  React.useEffect(() => {
    if (pathname.startsWith("/growth")) {
      setMode("growth");
    } else if (pathname.startsWith("/ironman")) {
      setMode("ironman");
    } else if (pathname.startsWith("/finance")) {
      setMode("finance");
    } else {
      setMode("school");
    }
  }, [pathname, setMode]);

  const growthChrome = pathname.startsWith("/growth");
  const ironmanChrome = pathname.startsWith("/ironman");
  const financeChrome = pathname.startsWith("/finance");

  return (
    <div className="flex min-h-svh w-full">
      <div className="hidden md:flex">
        <AppSidebar currentPath={pathname} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader currentPath={pathname} />
        <main
          className={cn(
            "relative flex-1 overflow-auto px-4 pb-24 pt-4 md:px-8 md:pb-8 md:pt-6",
            growthChrome && "growth-os-canvas",
            ironmanChrome && "ironman-cc-canvas",
            financeChrome && "finance-cc-canvas",
          )}
        >
          {children}
        </main>
        <QuickAddFabWrapper />
      </div>
    </div>
  );
}

function QuickAddFabWrapper() {
  const pathname = usePathname();
  if (
    pathname.startsWith("/growth") ||
    pathname.startsWith("/ironman") ||
    pathname.startsWith("/finance")
  ) {
    return null;
  }
  return <QuickAddFab />;
}

function QuickAddFab() {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 md:bottom-8 md:right-8">
      <Button
        size="icon-lg"
        className="pointer-events-auto size-14 rounded-2xl shadow-lg"
        aria-label="Quick add"
        type="button"
        suppressHydrationWarning
        onClick={() => setOpen(true)}
      >
        <Plus className="size-7" />
      </Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl md:right-8 md:bottom-24 md:left-auto md:max-w-md md:rounded-xl">
          <SheetHeader>
            <SheetTitle>Quick add</SheetTitle>
          </SheetHeader>
          <div className="mt-4 grid gap-2 pb-6">
            <Link
              href="/notes/new"
              onClick={() => setOpen(false)}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "justify-start gap-2"
              )}
            >
              <StickyNote className="size-4" /> Note
            </Link>
            <Link
              href="/tasks?create=1"
              onClick={() => setOpen(false)}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "justify-start gap-2"
              )}
            >
              <ListTodo className="size-4" /> Task
            </Link>
            <Link
              href="/calendar?create=1"
              onClick={() => setOpen(false)}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "justify-start gap-2"
              )}
            >
              <Calendar className="size-4" /> Calendar event
            </Link>
            <Link
              href="/books?create=1"
              onClick={() => setOpen(false)}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "justify-start gap-2"
              )}
            >
              <BookOpen className="size-4" /> Book / reading
            </Link>
            <Link
              href="/saved-links?create=1"
              onClick={() => setOpen(false)}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "justify-start gap-2"
              )}
            >
              <Link2 className="size-4" /> Saved link
            </Link>
            <Link
              href="/flashcards?create=1"
              onClick={() => setOpen(false)}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "justify-start gap-2"
              )}
            >
              <Layers className="size-4" /> Flashcard deck
            </Link>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

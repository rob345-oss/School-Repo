"use client";

import Link from "next/link";
import {
  Activity,
  BarChart3,
  Bike,
  BookOpen,
  Brain,
  Calendar,
  CalendarDays,
  ClipboardList,
  CreditCard,
  DollarSign,
  FileStack,
  FileText,
  FileUp,
  Flag,
  FolderOpen,
  GraduationCap,
  HeartPulse,
  Home,
  Inbox,
  LayoutDashboard,
  Lightbulb,
  LineChart,
  Link2,
  ListTodo,
  Layers,
  Library,
  ListChecks,
  Landmark,
  Microscope,
  NotebookPen,
  PiggyBank,
  Receipt,
  Repeat,
  Rocket,
  Route,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Sprout,
  Stethoscope,
  Swords,
  Target,
  Timer,
  Trophy,
  BookMarked,
  Grid3x3,
  UtensilsCrossed,
  Wallet,
  Wrench,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { appWorkspaceModeFromPathname } from "@/lib/workspace-from-path";
import type { AppWorkspaceMode } from "@/store/app-mode-store";

export type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

export const schoolMainNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/calendar", label: "Calendar", icon: Calendar },
  { href: "/classes", label: "Classes", icon: GraduationCap },
  { href: "/notes", label: "Notes", icon: NotebookPen },
  { href: "/tasks", label: "Tasks", icon: ListTodo },
  { href: "/flashcards", label: "Flashcards", icon: Layers },
  { href: "/books", label: "Books", icon: BookOpen },
  { href: "/research", label: "Research", icon: Microscope },
  { href: "/timelines", label: "Timelines", icon: ClipboardList },
  { href: "/files", label: "Files", icon: FolderOpen },
  { href: "/study-guides", label: "Study guides", icon: BookMarked },
  { href: "/word-search", label: "Word search", icon: Grid3x3 },
];

export const schoolExtraNav: NavItem[] = [
  { href: "/saved-links", label: "Saved links", icon: Link2 },
  { href: "/brain-dump", label: "Brain dump", icon: Brain },
  { href: "/weekly-review", label: "Weekly review", icon: Sparkles },
  { href: "/focus", label: "Focus", icon: Timer },
  { href: "/search", label: "Search", icon: Search },
  { href: "/settings", label: "Settings", icon: Settings },
];

export const growthMainNav: NavItem[] = [
  { href: "/growth", label: "Dashboard", icon: Sprout },
  { href: "/growth/habits", label: "Habits", icon: Repeat },
  { href: "/growth/review", label: "Weekly review", icon: Sparkles },
  { href: "/growth/capture", label: "Capture", icon: Inbox },
  { href: "/growth/todos", label: "Todos", icon: ListChecks },
  { href: "/growth/calendar", label: "Calendar", icon: Calendar },
  { href: "/growth/playbooks", label: "Playbooks", icon: Library },
  { href: "/growth/goals", label: "Goals", icon: Target },
  { href: "/growth/business", label: "Business ideas", icon: Lightbulb },
  { href: "/growth/business-build", label: "Business Build", icon: Rocket },
  { href: "/growth/insights", label: "Insights", icon: BarChart3 },
  { href: "/growth/entries", label: "Journal", icon: NotebookPen },
];

export const growthExtraNav: NavItem[] = [
  { href: "/focus", label: "Deep work", icon: Timer },
  { href: "/files", label: "Files", icon: FolderOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

/** Ironman Command Center — routes under /ironman to avoid clashing with school paths */
export const ironmanMainNav: NavItem[] = [
  { href: "/ironman", label: "Dashboard", icon: Home },
  { href: "/ironman/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/ironman/analytics", label: "Volume", icon: LineChart },
  { href: "/ironman/gear", label: "Gear", icon: ShoppingBag },
  { href: "/ironman/nutrition", label: "Nutrition", icon: UtensilsCrossed },
  { href: "/ironman/notes", label: "Notes", icon: FileText },
  { href: "/ironman/research", label: "Research", icon: Wrench },
  { href: "/ironman/budget", label: "Budget", icon: DollarSign },
  { href: "/ironman/plans", label: "Plans", icon: ClipboardList },
  { href: "/ironman/race", label: "Race", icon: Flag },
  { href: "/ironman/checklists", label: "Checklists", icon: Bike },
  { href: "/ironman/checkins", label: "Check-ins", icon: HeartPulse },
  { href: "/ironman/reviews/weekly", label: "Weekly review", icon: Activity },
];

export const ironmanExtraNav: NavItem[] = [
  { href: "/ironman/injury", label: "Injury log", icon: Stethoscope },
  { href: "/ironman/simulation", label: "Race sim", icon: Swords },
  { href: "/ironman/routes", label: "Routes", icon: Route },
  { href: "/ironman/prs", label: "PRs", icon: Trophy },
  { href: "/ironman/files", label: "Files", icon: FileUp },
  { href: "/ironman/settings", label: "Training settings", icon: Settings },
];

/** Personal Finance OS — routes under /finance */
export const financeMainNav: NavItem[] = [
  { href: "/finance", label: "Overview", icon: LayoutDashboard },
  { href: "/finance/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/finance/accounts", label: "Accounts", icon: Landmark },
  { href: "/finance/transactions", label: "Transactions", icon: ListChecks },
  { href: "/finance/budgets", label: "Budgets", icon: Target },
  { href: "/finance/bills", label: "Bills", icon: CalendarDays },
  { href: "/finance/subscriptions", label: "Subscriptions", icon: Repeat },
  { href: "/finance/goals", label: "Savings goals", icon: PiggyBank },
  { href: "/finance/debt", label: "Debt", icon: CreditCard },
  { href: "/finance/net-worth", label: "Net worth", icon: LineChart },
  { href: "/finance/cash-flow", label: "Cash flow", icon: Activity },
  { href: "/finance/tax-center", label: "Tax center", icon: FileText },
  { href: "/finance/receipts", label: "Receipt vault", icon: Receipt },
  { href: "/finance/reviews", label: "Reviews", icon: Sparkles },
  { href: "/finance/imports", label: "Imports", icon: FileUp },
];

export const financeExtraNav: NavItem[] = [
  { href: "/finance/settings", label: "Finance settings", icon: Settings },
];

/** @deprecated Use schoolMainNav — kept for any external imports */
export const mainNav = schoolMainNav;
/** @deprecated Use schoolExtraNav */
export const extraNav = schoolExtraNav;

export function navForMode(mode: AppWorkspaceMode): {
  main: NavItem[];
  extra: NavItem[];
} {
  if (mode === "growth") {
    return { main: growthMainNav, extra: growthExtraNav };
  }
  if (mode === "ironman") {
    return { main: ironmanMainNav, extra: ironmanExtraNav };
  }
  if (mode === "finance") {
    return { main: financeMainNav, extra: financeExtraNav };
  }
  return { main: schoolMainNav, extra: schoolExtraNav };
}

export function SidebarNav({
  className,
  currentPath,
  main,
  extra,
  growthChrome = false,
  ironmanChrome = false,
  financeChrome = false,
}: {
  className?: string;
  currentPath: string;
  main: NavItem[];
  extra: NavItem[];
  growthChrome?: boolean;
  ironmanChrome?: boolean;
  financeChrome?: boolean;
}) {
  const LinkRow = ({ item }: { item: NavItem }) => {
    const Icon = item.icon;
    const active =
      currentPath === item.href ||
      (item.href !== "/dashboard" &&
        item.href !== "/growth" &&
        item.href !== "/ironman" &&
        item.href !== "/finance" &&
        currentPath.startsWith(`${item.href}/`));
    return (
      <Link
        href={item.href}
        className={cn(
          "flex items-center gap-3 px-3 py-2 text-[13px] font-medium transition-all duration-200",
          growthChrome || ironmanChrome || financeChrome
            ? "rounded-xl tracking-tight"
            : "rounded-xl",
          active
            ? growthChrome
              ? "growth-nav-active"
              : ironmanChrome
                ? "ironman-nav-active"
                : financeChrome
                  ? "finance-nav-active"
                  : "bg-sidebar-accent text-sidebar-accent-foreground"
            : growthChrome
              ? "text-[var(--growth-ink-muted)] hover:bg-black/[0.04] hover:text-[var(--growth-ink)] dark:hover:bg-white/[0.06]"
              : ironmanChrome
                ? "text-[var(--im-ink-muted)] hover:bg-black/[0.05] hover:text-[var(--im-ink)] dark:hover:bg-white/[0.06]"
                : financeChrome
                  ? "text-[var(--fin-ink-muted)] hover:bg-black/[0.05] hover:text-[var(--fin-ink)] dark:hover:bg-white/[0.06]"
                  : "text-muted-foreground hover:bg-muted/80 hover:text-foreground",
        )}
      >
        <Icon
          className={cn(
            "size-4 shrink-0",
            growthChrome || ironmanChrome || financeChrome
              ? "opacity-90"
              : "opacity-80",
          )}
        />
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <p
        className={cn(
          "px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.16em]",
          growthChrome
            ? "text-[var(--growth-ink-muted)]"
            : ironmanChrome
              ? "text-[var(--im-ink-muted)]"
              : financeChrome
                ? "text-[var(--fin-ink-muted)]"
                : "text-muted-foreground",
        )}
      >
        {growthChrome
          ? "Navigate"
          : ironmanChrome
            ? "Training"
            : financeChrome
              ? "Finance"
              : "Workspace"}
      </p>
      {main.map((item) => (
        <LinkRow key={item.href} item={item} />
      ))}
      <Separator
        className={cn(
          "my-2",
          (growthChrome || ironmanChrome || financeChrome) && "opacity-60",
        )}
      />
      <p
        className={cn(
          "px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.16em]",
          growthChrome
            ? "text-[var(--growth-ink-muted)]"
            : ironmanChrome
              ? "text-[var(--im-ink-muted)]"
              : financeChrome
                ? "text-[var(--fin-ink-muted)]"
                : "text-muted-foreground",
        )}
      >
        {growthChrome ? "Flow" : ironmanChrome ? "More" : financeChrome ? "System" : "Tools"}
      </p>
      {extra.map((item) => (
        <LinkRow key={item.href} item={item} />
      ))}
    </div>
  );
}

export function AppSidebar({
  currentPath,
  mobile,
}: {
  currentPath: string;
  mobile?: boolean;
}) {
  const navMode = appWorkspaceModeFromPathname(currentPath);
  const { main, extra } = navForMode(navMode);
  const isGrowth = navMode === "growth";
  const isIronman = navMode === "ironman";
  const isFinance = navMode === "finance";

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground",
        isGrowth && "growth-sidebar growth-os-root",
        isIronman && "ironman-sidebar ironman-cc-root",
        isFinance && "finance-sidebar finance-os-root",
        mobile ? "w-full" : "w-[15.5rem] shrink-0",
      )}
    >
      <div className="flex items-center gap-3 px-4 py-5">
        {isGrowth ? (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600 text-white shadow-lg shadow-teal-500/25 ring-1 ring-white/20">
            <Sprout className="size-[1.15rem]" strokeWidth={2.25} />
          </div>
        ) : isIronman ? (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 via-amber-500 to-cyan-600 text-white shadow-lg shadow-orange-500/25 ring-1 ring-white/25">
            <Activity className="size-[1.15rem]" strokeWidth={2.25} />
          </div>
        ) : isFinance ? (
          <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-600 to-slate-800 text-white shadow-lg shadow-indigo-500/30 ring-1 ring-white/20">
            <Wallet className="size-[1.15rem]" strokeWidth={2.25} />
          </div>
        ) : (
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <FileStack className="size-5" />
          </div>
        )}
        <div className="min-w-0 leading-tight">
          <div
            className={cn(
              "truncate font-semibold tracking-tight",
              isGrowth
                ? "text-[15px] text-[var(--growth-ink)]"
                : isIronman
                  ? "text-[15px] text-[var(--im-ink)]"
                  : isFinance
                    ? "text-[15px] text-[var(--fin-ink)]"
                    : "text-sm",
            )}
          >
            {isGrowth
              ? "Growth OS"
              : isIronman
                ? "Ironman CC"
                : isFinance
                  ? "Personal Finance OS"
                  : "School Repo"}
          </div>
          <div
            className={cn(
              "truncate text-xs",
              isGrowth
                ? "text-[var(--growth-ink-muted)]"
                : isIronman
                  ? "text-[var(--im-ink-muted)]"
                  : isFinance
                    ? "text-[var(--fin-ink-muted)]"
                    : "text-muted-foreground",
            )}
          >
            {isGrowth
              ? "Your growth stack"
              : isIronman
                ? "Command Center"
                : isFinance
                  ? "Private money command center"
                  : "Academic HQ"}
          </div>
        </div>
      </div>
      <ScrollArea className="flex-1 px-2 pb-4">
        <SidebarNav
          currentPath={currentPath}
          main={main}
          extra={extra}
          growthChrome={isGrowth}
          ironmanChrome={isIronman}
          financeChrome={isFinance}
        />
      </ScrollArea>
    </aside>
  );
}

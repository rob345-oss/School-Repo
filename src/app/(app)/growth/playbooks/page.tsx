import Link from "next/link";

import { GrowthPageHeader } from "@/components/growth/growth-page-header";
import { GrowthPanel, GrowthPanelTitle } from "@/components/growth/growth-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { createPlaybook, deletePlaybook } from "./actions";

export const dynamic = "force-dynamic";

const field =
  "rounded-xl border-[var(--growth-surface-border)] bg-white/50 text-[var(--growth-ink)] dark:bg-black/20";

export default async function GrowthPlaybooksPage() {
  const { supabase, user } = await requireUser();
  const { data: books } = await supabase
    .from("playbooks")
    .select("id, title, description, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  return (
    <div className="space-y-10">
      <GrowthPageHeader
        eyebrow="Systems"
        title="Playbooks"
        description="Notion-grade clarity: reusable runbooks for launches, reviews, and rituals you run more than once."
      />

      <GrowthPanel padding="md">
        <GrowthPanelTitle className="mb-4">New playbook</GrowthPanelTitle>
        <form action={createPlaybook} className="space-y-4">
          <Input
            name="title"
            placeholder="Title"
            required
            className={cn("h-11", field)}
          />
          <Textarea
            name="description"
            rows={2}
            placeholder="When do you reach for this?"
            className={cn(field)}
          />
          <Button
            type="submit"
            className="rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 px-8 text-white shadow-lg shadow-teal-500/20"
          >
            Create
          </Button>
        </form>
      </GrowthPanel>

      <div className="grid gap-4 sm:grid-cols-2">
        {!books?.length ? (
          <p className="text-sm text-[var(--growth-ink-muted)] sm:col-span-2">
            No playbooks yet — start with something you repeat weekly.
          </p>
        ) : (
          books.map((b) => (
            <GrowthPanel
              key={b.id}
              padding="md"
              className="flex flex-col transition-shadow duration-300 hover:shadow-lg"
            >
              <div className="mb-3 flex items-start justify-between gap-2">
                <Link
                  href={`/growth/playbooks/${b.id}`}
                  className="min-w-0 text-lg font-semibold tracking-tight text-[var(--growth-ink)] underline-offset-4 hover:underline"
                >
                  {b.title}
                </Link>
                <form action={deletePlaybook.bind(null, b.id)}>
                  <Button type="submit" variant="ghost" size="sm">
                    Delete
                  </Button>
                </form>
              </div>
              {b.description ? (
                <p className="text-sm leading-relaxed text-[var(--growth-ink-muted)]">
                  {b.description}
                </p>
              ) : (
                <p className="text-sm italic text-[var(--growth-ink-muted)]">
                  Add steps inside →
                </p>
              )}
            </GrowthPanel>
          ))
        )}
      </div>
    </div>
  );
}

import { notFound } from "next/navigation";
import Link from "next/link";

import { requireUser } from "@/lib/auth";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/app/page-header";
import { cn } from "@/lib/utils";
import { TimelineClient } from "./timeline-client";

export const dynamic = "force-dynamic";

export default async function TimelineDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const [{ data: timeline }, { data: items }] = await Promise.all([
    supabase.from("timelines").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("timeline_items")
      .select("*")
      .eq("timeline_id", id)
      .order("item_date"),
  ]);
  if (!timeline) notFound();
  return (
    <div>
      <PageHeader
        title={timeline.title}
        description={timeline.description ?? `Mode: ${timeline.mode}`}
        actions={
          <Link
            href="/timelines"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
          >
            <ArrowLeft className="size-4" /> All timelines
          </Link>
        }
      />
      <TimelineClient timeline={timeline} initialItems={items ?? []} />
    </div>
  );
}

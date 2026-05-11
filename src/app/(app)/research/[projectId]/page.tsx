import { notFound } from "next/navigation";
import Link from "next/link";

import { requireUser } from "@/lib/auth";
import { Button, buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/app/page-header";
import { cn } from "@/lib/utils";

import { ResearchProjectClient } from "./project-client";

export const dynamic = "force-dynamic";

export default async function ResearchProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { supabase } = await requireUser();
  const [{ data: project }, { data: sources }] = await Promise.all([
    supabase.from("research_projects").select("*").eq("id", projectId).maybeSingle(),
    supabase
      .from("research_sources")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false }),
  ]);
  if (!project) notFound();
  return (
    <div>
      <PageHeader
        title={project.title}
        description={project.description ?? "Track your sources and citations."}
        actions={
          <Link
            href="/research"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-2")}
          >
            <ArrowLeft className="size-4" /> All projects
          </Link>
        }
      />
      <ResearchProjectClient
        project={project}
        initialSources={sources ?? []}
      />
    </div>
  );
}

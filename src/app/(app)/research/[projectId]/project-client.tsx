"use client";

import * as React from "react";
import { Copy, Plus, Star, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { mlaCitation } from "@/lib/citations";
import { EmptyState } from "@/components/app/empty-state";

import {
  createResearchSource,
  deleteResearchSource,
  updateResearchSource,
} from "@/app/actions";

type Source = {
  id: string;
  title: string | null;
  author: string | null;
  url: string | null;
  published_on: string | null;
  citation_mla: string | null;
  credibility: number | null;
  bucket: "useful" | "maybe" | "not_useful";
  notes: string | null;
};

const BUCKETS: Source["bucket"][] = ["useful", "maybe", "not_useful"];

export function ResearchProjectClient({
  project,
  initialSources,
}: {
  project: { id: string; title: string };
  initialSources: Source[];
}) {
  const [sources, setSources] = React.useState(initialSources);
  const [pending, setPending] = React.useState(false);

  async function add(formData: FormData) {
    setPending(true);
    try {
      await createResearchSource(project.id, {
        title: (formData.get("title") as string) || null,
        author: (formData.get("author") as string) || null,
        url: (formData.get("url") as string) || null,
        published_on: (formData.get("published_on") as string) || null,
        notes: (formData.get("notes") as string) || null,
      });
      toast.success("Source added");
      // optimistic refetch via revalidate happens server-side; client adds for snappy UX
      setSources((p) => [
        {
          id: crypto.randomUUID(),
          title: (formData.get("title") as string) || null,
          author: (formData.get("author") as string) || null,
          url: (formData.get("url") as string) || null,
          published_on: (formData.get("published_on") as string) || null,
          citation_mla: null,
          credibility: null,
          bucket: "maybe",
          notes: (formData.get("notes") as string) || null,
        },
        ...p,
      ]);
    } catch {
      toast.error("Could not add");
    } finally {
      setPending(false);
    }
  }

  async function setBucket(id: string, bucket: Source["bucket"]) {
    await updateResearchSource(id, { bucket });
    setSources((p) => p.map((s) => (s.id === id ? { ...s, bucket } : s)));
  }
  async function setCredibility(id: string, credibility: number) {
    await updateResearchSource(id, { credibility });
    setSources((p) => p.map((s) => (s.id === id ? { ...s, credibility } : s)));
  }
  async function generateCitation(s: Source) {
    let siteName: string | null = null;
    try {
      siteName = s.url ? new URL(s.url).hostname : null;
    } catch {}
    const citation = mlaCitation({
      author: s.author,
      title: s.title,
      siteName,
      url: s.url,
      publishedOn: s.published_on,
    });
    await updateResearchSource(s.id, { citation_mla: citation });
    setSources((p) => p.map((x) => (x.id === s.id ? { ...x, citation_mla: citation } : x)));
    toast.success("Citation generated");
  }

  function exportBibliography() {
    const text = sources
      .filter((s) => s.bucket === "useful" || s.citation_mla)
      .map((s) => s.citation_mla || mlaCitation({
        author: s.author,
        title: s.title,
        url: s.url,
        publishedOn: s.published_on,
      }))
      .filter(Boolean)
      .sort()
      .join("\n\n");
    navigator.clipboard.writeText(text);
    toast.success("Bibliography copied to clipboard");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr,360px]">
      <div>
        <Tabs defaultValue="useful">
          <div className="flex items-center gap-2">
            <TabsList>
              {BUCKETS.map((b) => (
                <TabsTrigger key={b} value={b} className="capitalize">
                  {b.replace("_", " ")} ({sources.filter((s) => s.bucket === b).length})
                </TabsTrigger>
              ))}
            </TabsList>
            <Button size="sm" variant="outline" className="ml-auto gap-2" onClick={exportBibliography}>
              <Copy className="size-4" /> Bibliography
            </Button>
          </div>
          {BUCKETS.map((b) => (
            <TabsContent key={b} value={b} className="mt-4 space-y-2">
              {sources.filter((s) => s.bucket === b).length === 0 ? (
                <EmptyState
                  title={`No ${b.replace("_", " ")} sources`}
                  description="Drag the bucket selector to move sources here."
                />
              ) : (
                sources
                  .filter((s) => s.bucket === b)
                  .map((s) => (
                    <SourceCard
                      key={s.id}
                      source={s}
                      onSetBucket={(v) => setBucket(s.id, v)}
                      onSetCredibility={(v) => setCredibility(s.id, v)}
                      onGenerate={() => generateCitation(s)}
                      onDelete={async () => {
                        await deleteResearchSource(s.id, project.id);
                        setSources((p) => p.filter((x) => x.id !== s.id));
                        toast.success("Source removed");
                      }}
                    />
                  ))
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
      <Card>
        <CardContent className="space-y-3 py-4">
          <h3 className="text-sm font-semibold">Add a source</h3>
          <form action={add} className="grid gap-2">
            <div className="grid gap-1.5">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="author">Author</Label>
              <Input id="author" name="author" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="url">URL</Label>
              <Input id="url" name="url" type="url" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="published_on">Date published</Label>
              <Input id="published_on" name="published_on" type="date" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" rows={2} />
            </div>
            <Button type="submit" className="gap-2" disabled={pending}>
              <Plus className="size-4" /> {pending ? "Adding…" : "Add source"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function SourceCard({
  source,
  onSetBucket,
  onSetCredibility,
  onGenerate,
  onDelete,
}: {
  source: Source;
  onSetBucket: (b: Source["bucket"]) => void;
  onSetCredibility: (c: number) => void;
  onGenerate: () => void;
  onDelete: () => void;
}) {
  return (
    <Card>
      <CardContent className="space-y-2 py-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="line-clamp-1 text-sm font-medium">
              {source.title || source.url || "Untitled source"}
            </div>
            {source.author ? (
              <div className="text-xs text-muted-foreground">{source.author}</div>
            ) : null}
            {source.url ? (
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="line-clamp-1 text-xs text-primary hover:underline"
              >
                {source.url}
              </a>
            ) : null}
          </div>
          <Button size="icon-sm" variant="ghost" onClick={onDelete}>
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
        {source.notes ? (
          <p className="text-xs text-muted-foreground">{source.notes}</p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <Select value={source.bucket} onValueChange={(v) => onSetBucket(v as Source["bucket"])}>
            <SelectTrigger className="h-7 w-[120px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="useful">Useful</SelectItem>
              <SelectItem value="maybe">Maybe</SelectItem>
              <SelectItem value="not_useful">Not useful</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => onSetCredibility(n)}
                title={`Credibility ${n}/5`}
              >
                <Star
                  className={
                    source.credibility && source.credibility >= n
                      ? "size-4 fill-amber-500 text-amber-500"
                      : "size-4 text-muted-foreground"
                  }
                />
              </button>
            ))}
          </div>
          <Button size="sm" variant="outline" className="ml-auto gap-2" onClick={onGenerate}>
            <Wand2 className="size-3" /> MLA cite
          </Button>
        </div>
        {source.citation_mla ? (
          <p className="text-xs text-muted-foreground italic">{source.citation_mla}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

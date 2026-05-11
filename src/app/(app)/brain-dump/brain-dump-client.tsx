"use client";

import * as React from "react";
import { Brain, Plus, Trash2, ListTodo, Check } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";

import {
  convertBrainDumpToTask,
  createBrainDumpItem,
  deleteBrainDumpItem,
} from "@/app/actions";

type Item = {
  id: string;
  body: string;
  processed: boolean;
  created_at: string;
};

export function BrainDumpClient({ items }: { items: Item[] }) {
  const [body, setBody] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    const fd = new FormData();
    fd.set("body", body);
    setPending(true);
    try {
      await createBrainDumpItem(fd);
      setBody("");
    } catch {
      toast.error("Could not save");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Brain dump"
        description="Capture thoughts fast — sort them later."
      />
      <Card>
        <CardContent className="py-4">
          <form onSubmit={add} className="flex gap-2">
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={2}
              placeholder="Quick thought, idea, or to-do…"
            />
            <Button type="submit" className="self-end gap-2" disabled={pending}>
              <Plus className="size-4" /> Add
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-4 space-y-2">
        {items.length === 0 ? (
          <EmptyState
            icon={Brain}
            title="Your brain dump is empty"
            description="Start writing — speed over polish. You can convert items into tasks or notes later."
          />
        ) : (
          items.map((it) => (
            <Card key={it.id} className={it.processed ? "opacity-60" : ""}>
              <CardContent className="flex items-start gap-3 py-3">
                <span className="mt-0.5 text-xs text-muted-foreground">
                  {format(new Date(it.created_at), "MMM d, h:mm a")}
                </span>
                <div className="flex-1 whitespace-pre-wrap text-sm">{it.body}</div>
                <div className="flex gap-1">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    title="Convert to task"
                    onClick={async () => {
                      await convertBrainDumpToTask(it.id, it.body);
                      toast.success("Converted to task");
                    }}
                  >
                    <ListTodo className="size-4" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => setDeleteId(it.id)}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(v) => !v && setDeleteId(null)}
        title="Delete item?"
        onConfirm={async () => {
          if (!deleteId) return;
          await deleteBrainDumpItem(deleteId);
          toast.success("Removed");
        }}
      />
    </div>
  );
}

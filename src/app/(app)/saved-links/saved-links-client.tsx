"use client";

import * as React from "react";
import { Link2, Plus, Trash2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClassPicker } from "@/components/app/class-picker";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";

import { createSavedLink, deleteSavedLink } from "@/app/actions";

type SavedLink = {
  id: string;
  url: string;
  title: string | null;
  description: string | null;
  favicon: string | null;
  class_id: string | null;
};

export function SavedLinksClient({
  links,
  classes,
}: {
  links: SavedLink[];
  classes: { id: string; name: string; color: string | null }[];
}) {
  const sp = useSearchParams();
  const [open, setOpen] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (sp.get("create") === "1") setOpen(true);
  }, [sp]);

  return (
    <div>
      <PageHeader
        title="Saved links"
        description="Useful websites, references, and resources."
        actions={
          <Button size="sm" className="gap-2" onClick={() => setOpen(true)}>
            <Plus className="size-4" /> Save link
          </Button>
        }
      />
      {links.length === 0 ? (
        <EmptyState
          icon={Link2}
          title="No saved links yet"
          description="Bookmark study websites, calculators, and resources here."
          action={
            <Button size="sm" className="gap-2" onClick={() => setOpen(true)}>
              <Plus className="size-4" /> Save link
            </Button>
          }
        />
      ) : (
        <div className="grid gap-2 md:grid-cols-2">
          {links.map((l) => (
            <Card key={l.id}>
              <CardContent className="flex items-center gap-3 py-3">
                {l.favicon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.favicon} alt="" className="size-5 rounded" />
                ) : (
                  <div className="size-5 rounded bg-muted" />
                )}
                <div className="min-w-0 flex-1">
                  <a
                    href={l.url}
                    target="_blank"
                    rel="noreferrer"
                    className="line-clamp-1 text-sm font-medium hover:underline"
                  >
                    {l.title ?? l.url}
                  </a>
                  <div className="line-clamp-1 text-xs text-muted-foreground">
                    {l.url}
                  </div>
                </div>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                >
                  <ExternalLink className="size-4" />
                </a>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => setConfirmDeleteId(l.id)}
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <CreateLinkDialog open={open} onOpenChange={setOpen} classes={classes} />
      <ConfirmDialog
        open={!!confirmDeleteId}
        onOpenChange={(v) => !v && setConfirmDeleteId(null)}
        title="Delete saved link?"
        onConfirm={async () => {
          if (!confirmDeleteId) return;
          await deleteSavedLink(confirmDeleteId);
          toast.success("Deleted");
        }}
      />
    </div>
  );
}

function CreateLinkDialog({
  open,
  onOpenChange,
  classes,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  classes: { id: string; name: string; color: string | null }[];
}) {
  const [classId, setClassId] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    if (classId) formData.set("class_id", classId);
    try {
      await createSavedLink(formData);
      toast.success("Link saved");
      onOpenChange(false);
    } catch {
      toast.error("Could not save");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save a link</DialogTitle>
        </DialogHeader>
        <form action={onSubmit} className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="url">URL</Label>
            <Input id="url" name="url" type="url" required placeholder="https://" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" placeholder="Khan Academy" />
          </div>
          <div className="grid gap-2">
            <Label>Class</Label>
            <ClassPicker value={classId} onChange={setClassId} classes={classes} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

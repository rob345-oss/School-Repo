"use client";

import * as React from "react";
import { BookOpen, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ClassPicker } from "@/components/app/class-picker";
import { ClassDot } from "@/components/app/colored-badge";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { createBook, deleteBook, updateBook } from "@/app/actions";

type Book = {
  id: string;
  title: string;
  author: string | null;
  pages_total: number | null;
  pages_read: number | null;
  due_date: string | null;
  status: "not_started" | "reading" | "finished";
  class_id: string | null;
};

export function BooksClient({
  initialBooks,
  classes,
}: {
  initialBooks: Book[];
  classes: { id: string; name: string; color: string | null }[];
}) {
  const sp = useSearchParams();
  const [books, setBooks] = React.useState(initialBooks);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const [statusFilter, setStatusFilter] = React.useState("all");
  const classMap = new Map(classes.map((c) => [c.id, c]));

  React.useEffect(() => {
    if (sp.get("create") === "1") setCreateOpen(true);
  }, [sp]);

  const filtered = books.filter(
    (b) => statusFilter === "all" || b.status === statusFilter
  );

  return (
    <div>
      <PageHeader
        title="Books & readings"
        description="Track textbooks, articles, and assigned chapters."
        actions={
          <div className="flex items-center gap-2">
            <Select value={statusFilter} onValueChange={(v) => v && setStatusFilter(v)}>
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="not_started">Not started</SelectItem>
                <SelectItem value="reading">Reading</SelectItem>
                <SelectItem value="finished">Finished</SelectItem>
              </SelectContent>
            </Select>
            <Button size="sm" className="gap-2" onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" /> Add book
            </Button>
          </div>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No books yet"
          description="Add a book or article to start tracking your reading."
          action={
            <Button size="sm" onClick={() => setCreateOpen(true)} className="gap-2">
              <Plus className="size-4" /> Add book
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filtered.map((b) => {
            const cls = classMap.get(b.class_id ?? "");
            const total = b.pages_total ?? 0;
            const read = b.pages_read ?? 0;
            const pct = total ? Math.min(100, Math.round((read / total) * 100)) : 0;
            return (
              <Card key={b.id}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-base">
                    {cls ? <ClassDot color={cls.color} /> : null}
                    {b.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-xs text-muted-foreground">
                    {b.author ?? "Unknown author"}
                    {b.due_date ? ` · due ${new Date(b.due_date).toLocaleDateString()}` : ""}
                  </div>
                  {total ? (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span>Progress</span>
                        <span>
                          {read}/{total}
                        </span>
                      </div>
                      <Progress value={pct} />
                    </div>
                  ) : null}
                  <div className="flex items-center gap-2">
                    <Select
                      value={b.status}
                      onValueChange={async (v) => {
                        await updateBook(b.id, { status: v });
                        setBooks((p) =>
                          p.map((x) => (x.id === b.id ? { ...x, status: v as Book["status"] } : x))
                        );
                      }}
                    >
                      <SelectTrigger className="w-[140px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="not_started">Not started</SelectItem>
                        <SelectItem value="reading">Reading</SelectItem>
                        <SelectItem value="finished">Finished</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      type="number"
                      defaultValue={read}
                      className="w-20"
                      min={0}
                      max={total || undefined}
                      onBlur={async (e) => {
                        const v = Math.max(0, Number(e.target.value));
                        await updateBook(b.id, { pages_read: v });
                      }}
                    />
                    <span className="text-xs text-muted-foreground">pages read</span>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => setConfirmDeleteId(b.id)}
                      className="ml-auto"
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <CreateBookDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        classes={classes}
      />
      <ConfirmDialog
        open={!!confirmDeleteId}
        onOpenChange={(v) => !v && setConfirmDeleteId(null)}
        title="Delete book?"
        onConfirm={async () => {
          if (!confirmDeleteId) return;
          await deleteBook(confirmDeleteId);
          setBooks((p) => p.filter((b) => b.id !== confirmDeleteId));
          toast.success("Removed");
        }}
      />
    </div>
  );
}

function CreateBookDialog({
  open,
  onOpenChange,
  classes,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classes: { id: string; name: string; color: string | null }[];
}) {
  const [classId, setClassId] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    if (classId) formData.set("class_id", classId);
    try {
      await createBook(formData);
      toast.success("Book added");
      onOpenChange(false);
    } catch {
      toast.error("Could not add");
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a book</DialogTitle>
        </DialogHeader>
        <form action={onSubmit} className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" required placeholder="Hamlet" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="author">Author</Label>
            <Input id="author" name="author" placeholder="Shakespeare" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label htmlFor="pages_total">Pages</Label>
              <Input id="pages_total" name="pages_total" type="number" min={0} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="due_date">Due</Label>
              <Input id="due_date" name="due_date" type="date" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pages_assigned">Pages assigned</Label>
            <Input id="pages_assigned" name="pages_assigned" placeholder="Ch. 1–3" />
          </div>
          <div className="grid gap-2">
            <Label>Class</Label>
            <ClassPicker value={classId} onChange={setClassId} classes={classes} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={pending}>{pending ? "Adding…" : "Add"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

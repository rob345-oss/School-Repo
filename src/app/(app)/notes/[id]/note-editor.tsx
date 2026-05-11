"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { ArrowLeft, Download, FileDown, Pin, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClassPicker } from "@/components/app/class-picker";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import {
  RichTextEditor,
  type RichTextEditorHandle,
} from "@/components/app/rich-text-editor";
import { cn } from "@/lib/utils";

import { deleteNote, updateNote } from "@/app/actions";

type Note = {
  id: string;
  title: string;
  content: unknown;
  plain_text: string | null;
  class_id: string | null;
  pinned: boolean;
  favorite: boolean;
  topic: string | null;
  unit: string | null;
  note_date: string | null;
};

export function NoteEditor({
  note,
  classes,
}: {
  note: Note;
  classes: { id: string; name: string; color: string | null }[];
}) {
  const router = useRouter();
  const editorRef = React.useRef<RichTextEditorHandle>(null);
  const [title, setTitle] = React.useState(note.title);
  const [classId, setClassId] = React.useState(note.class_id);
  const [pinned, setPinned] = React.useState(note.pinned);
  const [favorite, setFavorite] = React.useState(note.favorite);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [savedAt, setSavedAt] = React.useState<Date | null>(null);

  const persist = useDebouncedCallback(async (payload: Partial<Note>) => {
    try {
      await updateNote(note.id, payload as never);
      setSavedAt(new Date());
    } catch {
      toast.error("Save failed");
    }
  }, 700);

  function exportMarkdown() {
    const body = editorRef.current?.getText() ?? "";
    const md = `# ${title}\n\n${body}`;
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title || "note"}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function exportPDF() {
    const { default: jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ unit: "pt", format: "letter" });
    const text = editorRef.current?.getText() ?? "";
    pdf.setFontSize(18);
    pdf.text(title, 56, 64);
    pdf.setFontSize(11);
    const lines = pdf.splitTextToSize(text || "Empty note.", 480);
    pdf.text(lines, 56, 96);
    pdf.save(`${title || "note"}.pdf`);
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <Link
          href="/notes"
          className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-2")}
        >
          <ArrowLeft className="size-4" /> Notes
        </Link>
        <span className="ml-auto text-xs text-muted-foreground">
          {savedAt ? `Saved ${savedAt.toLocaleTimeString()}` : "Auto-saves"}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => {
            setPinned(!pinned);
            persist({ pinned: !pinned });
          }}
          title="Pin"
        >
          <Pin
            className={cn("size-4", pinned ? "fill-amber-500 text-amber-500" : "")}
          />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => {
            setFavorite(!favorite);
            persist({ favorite: !favorite });
          }}
          title="Favorite"
        >
          <Star
            className={cn("size-4", favorite ? "fill-amber-500 text-amber-500" : "")}
          />
        </Button>
        <Button variant="ghost" size="sm" onClick={exportMarkdown} className="gap-2">
          <FileDown className="size-4" /> .md
        </Button>
        <Button variant="ghost" size="sm" onClick={exportPDF} className="gap-2">
          <Download className="size-4" /> PDF
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setConfirmDelete(true)}
          title="Delete"
        >
          <Trash2 className="size-4 text-destructive" />
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr,260px]">
        <div className="space-y-3">
          <Input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              persist({ title: e.target.value });
            }}
            placeholder="Untitled"
            className="h-14 border-0 px-2 text-3xl font-semibold shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />
          <RichTextEditor
            ref={editorRef}
            initialContent={note.content as never}
            placeholder="Start writing… use the toolbar above to format."
            onChange={({ json, text }) => {
              persist({ content: json as never, plain_text: text });
            }}
          />
        </div>
        <aside className="space-y-3">
          <div className="rounded-2xl border bg-background p-4 space-y-3">
            <div className="grid gap-1.5">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Class
              </Label>
              <ClassPicker
                value={classId}
                onChange={(v) => {
                  setClassId(v);
                  persist({ class_id: v });
                }}
                classes={classes}
              />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Topic
              </Label>
              <Input
                defaultValue={note.topic ?? ""}
                onChange={(e) => persist({ topic: e.target.value || null })}
              />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Unit
              </Label>
              <Input
                defaultValue={note.unit ?? ""}
                onChange={(e) => persist({ unit: e.target.value || null })}
              />
            </div>
            <div className="grid gap-1.5">
              <Label className="text-xs uppercase tracking-wide text-muted-foreground">
                Date
              </Label>
              <Input
                type="date"
                defaultValue={note.note_date ?? ""}
                onChange={(e) => persist({ note_date: e.target.value || null })}
              />
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this note?"
        description="The note will be permanently removed."
        onConfirm={async () => {
          await deleteNote(note.id);
          toast.success("Note deleted");
          router.push("/notes");
        }}
      />
    </div>
  );
}

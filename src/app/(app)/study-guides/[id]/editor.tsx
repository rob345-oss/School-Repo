"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useDebouncedCallback } from "use-debounce";
import { ArrowLeft, Download, Sparkles, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { PageHeader } from "@/components/app/page-header";
import { cn } from "@/lib/utils";

import { deleteStudyGuide, updateStudyGuide } from "@/app/actions";

type Section = "keyTerms" | "mainIdeas" | "dates" | "questions" | "problems";

type Content = {
  keyTerms: string[];
  mainIdeas: string[];
  dates: string[];
  questions: string[];
  problems: string[];
  summary: string;
};

const SECTIONS: { id: Section; label: string; placeholder: string }[] = [
  { id: "keyTerms", label: "Key terms", placeholder: "Mitosis — process of cell division…" },
  { id: "mainIdeas", label: "Main ideas", placeholder: "Cells are the basic unit of life" },
  { id: "dates", label: "Important dates / formulas", placeholder: "F = ma" },
  { id: "questions", label: "Questions to review", placeholder: "What are the phases of mitosis?" },
  { id: "problems", label: "Practice problems", placeholder: "Solve for x: …" },
];

export function StudyGuideEditor({
  guide,
  notes,
  aiEnabled,
}: {
  guide: { id: string; title: string; content: unknown; class_id: string | null; exam_date: string | null };
  notes: { id: string; title: string; plain_text: string | null; class_id: string | null }[];
  aiEnabled: boolean;
}) {
  const router = useRouter();
  const [title, setTitle] = React.useState(guide.title);
  const initialContent = (guide.content as Content) || {
    keyTerms: [],
    mainIdeas: [],
    dates: [],
    questions: [],
    problems: [],
    summary: "",
  };
  const [content, setContent] = React.useState<Content>(initialContent);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [aiBusy, setAiBusy] = React.useState(false);

  const persist = useDebouncedCallback(async (payload: Record<string, unknown>) => {
    try {
      await updateStudyGuide(guide.id, payload);
    } catch {
      toast.error("Save failed");
    }
  }, 700);

  function setSection(id: Section, value: string) {
    const lines = value.split(/\n+/).map((s) => s.trim()).filter(Boolean);
    const next = { ...content, [id]: lines };
    setContent(next);
    persist({ content: next });
  }

  function generateFromNotes() {
    const sourceNotes = notes
      .filter((n) => guide.class_id ? n.class_id === guide.class_id : true)
      .slice(0, 5);
    if (!sourceNotes.length) {
      toast.info("Add notes for this class first");
      return;
    }
    const draft: Content = {
      ...content,
      mainIdeas: Array.from(
        new Set(
          [
            ...content.mainIdeas,
            ...sourceNotes
              .flatMap((n) => (n.plain_text ?? "").split(/[.!?]\s+/))
              .filter((s) => s.length > 30 && s.length < 200)
              .slice(0, 8),
          ]
        )
      ),
      questions: Array.from(
        new Set([
          ...content.questions,
          ...sourceNotes
            .flatMap((n) => (n.plain_text ?? "").split(/\n/))
            .filter((s) => s.includes("?"))
            .slice(0, 6),
        ])
      ),
    };
    setContent(draft);
    persist({ content: draft });
    toast.success("Drafted from notes");
  }

  async function aiQuestions() {
    if (!aiEnabled) {
      toast.info("Add OPENAI_API_KEY to enable AI questions");
      return;
    }
    setAiBusy(true);
    try {
      const r = await fetch("/api/ai/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          notes: notes.slice(0, 5).map((n) => ({ title: n.title, text: n.plain_text })),
        }),
      });
      const data = await r.json();
      if (data.questions?.length) {
        const next = { ...content, questions: [...content.questions, ...data.questions] };
        setContent(next);
        persist({ content: next });
        toast.success(`Added ${data.questions.length} questions`);
      } else if (data.error) {
        toast.error(data.error);
      }
    } catch {
      toast.error("AI request failed");
    } finally {
      setAiBusy(false);
    }
  }

  async function exportPDF() {
    const { default: jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ unit: "pt", format: "letter" });
    let y = 56;
    pdf.setFontSize(20);
    pdf.text(title, 56, y);
    y += 30;
    pdf.setFontSize(11);
    for (const s of SECTIONS) {
      pdf.setFontSize(14);
      pdf.text(s.label, 56, y);
      y += 18;
      pdf.setFontSize(11);
      for (const line of content[s.id]) {
        const wrapped = pdf.splitTextToSize(`• ${line}`, 480);
        if (y + wrapped.length * 14 > 740) {
          pdf.addPage();
          y = 56;
        }
        pdf.text(wrapped, 56, y);
        y += wrapped.length * 14 + 2;
      }
      y += 10;
    }
    pdf.setFontSize(14);
    if (y + 60 > 740) {
      pdf.addPage();
      y = 56;
    }
    pdf.text("Summary", 56, y);
    y += 18;
    pdf.setFontSize(11);
    const sumLines = pdf.splitTextToSize(content.summary || "—", 480);
    pdf.text(sumLines, 56, y);
    pdf.save(`${title || "study-guide"}.pdf`);
  }

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <Link href="/study-guides" className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-2")}>
          <ArrowLeft className="size-4" /> Back
        </Link>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={generateFromNotes}>
            <Wand2 className="size-4" /> Draft from notes
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={aiQuestions}
            disabled={aiBusy}
            title={aiEnabled ? undefined : "Set OPENAI_API_KEY to enable"}
          >
            <Sparkles className="size-4" />
            {aiBusy ? "Thinking…" : "AI questions"}
          </Button>
          <Button variant="outline" size="sm" className="gap-2" onClick={exportPDF}>
            <Download className="size-4" /> PDF
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      </div>

      <Input
        value={title}
        onChange={(e) => {
          setTitle(e.target.value);
          persist({ title: e.target.value });
        }}
        className="h-14 border-0 px-2 text-3xl font-semibold shadow-none focus-visible:ring-0"
      />

      <div className="grid gap-4 md:grid-cols-2">
        {SECTIONS.map((s) => (
          <Card key={s.id}>
            <CardContent className="space-y-2 py-4">
              <Label className="text-sm font-semibold">{s.label}</Label>
              <Textarea
                rows={6}
                placeholder={`${s.placeholder}\n(one per line)`}
                defaultValue={(content[s.id] ?? []).join("\n")}
                onBlur={(e) => setSection(s.id, e.target.value)}
              />
            </CardContent>
          </Card>
        ))}
        <Card className="md:col-span-2">
          <CardContent className="space-y-2 py-4">
            <Label className="text-sm font-semibold">Summary</Label>
            <Textarea
              rows={5}
              defaultValue={content.summary}
              onBlur={(e) => {
                const next = { ...content, summary: e.target.value };
                setContent(next);
                persist({ content: next });
              }}
            />
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete study guide?"
        onConfirm={async () => {
          await deleteStudyGuide(guide.id);
          toast.success("Deleted");
          router.push("/study-guides");
        }}
      />
    </div>
  );
}

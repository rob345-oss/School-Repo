"use client";

import * as React from "react";
import { Download, Save, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";
import { generateWordSearch, type WordSearchGrid } from "@/lib/word-search";

import { deleteWordSearch, saveWordSearch } from "@/app/actions";

export function WordSearchClient({
  saved,
}: {
  saved: { id: string; title: string; words: string[]; created_at: string }[];
}) {
  const [title, setTitle] = React.useState("Vocabulary");
  const [wordsText, setWordsText] = React.useState("mitosis\nmeiosis\nnucleus\norganelle\ndna\nrna");
  const [includeAnswerKey, setIncludeAnswerKey] = React.useState(true);
  const [grid, setGrid] = React.useState<WordSearchGrid | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  function generate() {
    const words = wordsText.split(/\s+|,/).filter(Boolean);
    if (!words.length) {
      toast.error("Add some words first");
      return;
    }
    setGrid(generateWordSearch(words));
  }

  async function save() {
    if (!grid) return;
    await saveWordSearch({
      title,
      words: wordsText.split(/\s+|,/).filter(Boolean),
      grid: grid as never,
      include_answer_key: includeAnswerKey,
    });
    toast.success("Saved");
  }

  async function exportPDF() {
    if (!grid) return;
    const { default: jsPDF } = await import("jspdf");
    const pdf = new jsPDF({ unit: "pt", format: "letter" });
    pdf.setFontSize(20);
    pdf.text(title, 56, 56);
    const cell = 22;
    const startX = 56;
    const startY = 80;
    pdf.setFontSize(12);
    for (let r = 0; r < grid.size; r++) {
      for (let c = 0; c < grid.size; c++) {
        const x = startX + c * cell + cell / 2;
        const y = startY + r * cell + cell / 2 + 4;
        pdf.text(grid.rows[r][c], x, y, { align: "center" });
      }
    }
    pdf.setFontSize(11);
    const wordY = startY + grid.size * cell + 30;
    pdf.text("Words to find:", 56, wordY);
    const wordsList = wordsText.split(/\s+|,/).filter(Boolean).map((w) => w.toUpperCase());
    pdf.text(pdf.splitTextToSize(wordsList.join("  ·  "), 480), 56, wordY + 16);

    if (includeAnswerKey) {
      pdf.addPage();
      pdf.setFontSize(20);
      pdf.text(`${title} — Answer key`, 56, 56);
      pdf.setFontSize(11);
      grid.placements.forEach((p, i) => {
        pdf.text(
          `${p.word} → row ${p.row + 1}, col ${p.col + 1}, dir (${p.dRow},${p.dCol})`,
          56,
          80 + i * 16
        );
      });
    }
    pdf.save(`${title || "word-search"}.pdf`);
  }

  return (
    <div>
      <PageHeader
        title="Word search generator"
        description="Make printable vocab searches in seconds."
      />
      <div className="grid gap-4 lg:grid-cols-[1fr,360px]">
        <Card>
          <CardContent className="space-y-3 py-4">
            <div className="grid gap-2">
              <Label htmlFor="ws-title">Title</Label>
              <Input
                id="ws-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="ws-words">Words (one per line or comma-separated)</Label>
              <Textarea
                id="ws-words"
                rows={6}
                value={wordsText}
                onChange={(e) => setWordsText(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={includeAnswerKey} onCheckedChange={setIncludeAnswerKey} id="ans" />
              <Label htmlFor="ans">Include answer key</Label>
            </div>
            <div className="flex gap-2">
              <Button onClick={generate} className="gap-2">
                <Sparkles className="size-4" /> Generate
              </Button>
              <Button variant="outline" onClick={save} disabled={!grid} className="gap-2">
                <Save className="size-4" /> Save
              </Button>
              <Button variant="outline" onClick={exportPDF} disabled={!grid} className="gap-2">
                <Download className="size-4" /> PDF
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Preview</CardTitle>
          </CardHeader>
          <CardContent>
            {grid ? (
              <div
                className="grid gap-px overflow-x-auto rounded-lg border bg-border p-px font-mono text-[11px]"
                style={{ gridTemplateColumns: `repeat(${grid.size}, minmax(20px,1fr))` }}
              >
                {grid.rows.flatMap((row, r) =>
                  row.map((char, c) => (
                    <div
                      key={`${r}-${c}`}
                      className="flex aspect-square items-center justify-center bg-background"
                    >
                      {char}
                    </div>
                  ))
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Generate to see the grid.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Saved word searches</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {saved.length === 0 ? (
            <EmptyState title="None saved" description="Generate one and click Save." />
          ) : (
            saved.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between rounded-lg border bg-background p-2 text-sm"
              >
                <div>
                  <div className="font-medium">{s.title}</div>
                  <div className="text-xs text-muted-foreground">
                    {s.words.length} words · {format(new Date(s.created_at), "MMM d")}
                  </div>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => setConfirmDeleteId(s.id)}
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!confirmDeleteId}
        onOpenChange={(v) => !v && setConfirmDeleteId(null)}
        title="Delete saved word search?"
        onConfirm={async () => {
          if (!confirmDeleteId) return;
          await deleteWordSearch(confirmDeleteId);
          toast.success("Deleted");
        }}
      />
    </div>
  );
}

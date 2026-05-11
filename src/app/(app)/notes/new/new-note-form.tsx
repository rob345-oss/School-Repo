"use client";

import * as React from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { ClassPicker } from "@/components/app/class-picker";
import { PageHeader } from "@/components/app/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { createNote } from "@/app/actions";

const TEMPLATES = [
  { value: "lecture", label: "Lecture notes" },
  { value: "book", label: "Book notes" },
  { value: "essay", label: "Essay outline" },
  { value: "lab", label: "Lab report" },
  { value: "project", label: "Project plan" },
  { value: "exam_review", label: "Exam review" },
];

export function NewNoteForm({
  classes,
  templates,
}: {
  classes: { id: string; name: string; color: string | null }[];
  templates: { id: string; name: string; kind: string; content: unknown }[];
}) {
  const [classId, setClassId] = React.useState<string | null>(null);
  const [template, setTemplate] = React.useState<string>("");
  const [pending, setPending] = React.useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    if (classId) formData.set("class_id", classId);
    if (template) formData.set("template", template);
    try {
      await createNote(formData);
    } catch {
      toast.error("Could not create note");
    } finally {
      setPending(false);
    }
  }

  return (
    <div>
      <PageHeader title="New note" description="Pick a template to start fast." />
      <Card>
        <CardContent className="py-6">
          <form action={onSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                name="title"
                required
                placeholder="Cell structure — Wednesday lecture"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label>Class</Label>
                <ClassPicker
                  value={classId}
                  onChange={setClassId}
                  classes={classes}
                />
              </div>
              <div className="grid gap-2">
                <Label>Template</Label>
                <Select value={template} onValueChange={(v) => v != null && setTemplate(v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Blank" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Blank</SelectItem>
                    {TEMPLATES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                    {templates.map((t) => (
                      <SelectItem key={t.id} value={t.kind}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="submit" disabled={pending}>
                {pending ? "Creating…" : "Create"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

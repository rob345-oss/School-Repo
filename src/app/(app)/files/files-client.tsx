"use client";

import * as React from "react";
import { FolderOpen, Trash2, Upload, FileIcon, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

import {
  deleteSchoolFile,
  getSchoolFileSignedUrl,
  uploadSchoolFiles,
} from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ClassPicker } from "@/components/app/class-picker";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { EmptyState } from "@/components/app/empty-state";
import { PageHeader } from "@/components/app/page-header";

type FileRow = {
  id: string;
  name: string;
  mime: string | null;
  size: number | null;
  path: string;
  folder: string | null;
  class_id: string | null;
  created_at: string;
};

export function FilesClient({
  initialFiles,
  classes,
}: {
  initialFiles: FileRow[];
  classes: { id: string; name: string; color: string | null }[];
}) {
  const [files, setFiles] = React.useState(initialFiles);
  const [classId, setClassId] = React.useState<string | null>(null);
  const [folder, setFolder] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const fileInput = React.useRef<HTMLInputElement>(null);

  async function handleUpload(list: FileList | null) {
    if (!list?.length) return;
    setPending(true);
    try {
      const fd = new FormData();
      for (const file of Array.from(list)) fd.append("files", file);
      fd.append("folder", folder || "/");
      if (classId) fd.append("class_id", classId);
      const uploaded = await uploadSchoolFiles(fd);
      setFiles((p) => [...uploaded.map((u) => u as FileRow), ...p]);
      if (uploaded.length) toast.success(`Uploaded ${uploaded.length} file(s)`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    }
    setPending(false);
  }

  async function handleDelete(id: string) {
    const f = files.find((x) => x.id === id);
    if (!f) return;
    try {
      await deleteSchoolFile(f.path, f.id);
      setFiles((p) => p.filter((x) => x.id !== id));
      toast.success("Deleted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete");
    }
  }

  return (
    <div>
      <PageHeader
        title="Files"
        description="PDFs, images, worksheets, and other documents."
      />
      <Card className="mb-4">
        <CardContent className="flex flex-col gap-3 py-4 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Class
            </label>
            <ClassPicker value={classId} onChange={setClassId} classes={classes} />
          </div>
          <div className="flex-1">
            <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Folder
            </label>
            <input
              type="text"
              value={folder}
              onChange={(e) => setFolder(e.target.value)}
              placeholder="/biology/lab-1"
              className="flex h-9 w-full rounded-md border bg-background px-3 text-sm shadow-xs"
            />
          </div>
          <Button
            type="button"
            className="gap-2"
            onClick={() => fileInput.current?.click()}
            disabled={pending}
          >
            <Upload className="size-4" />
            {pending ? "Uploading…" : "Upload"}
          </Button>
          <input
            ref={fileInput}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => handleUpload(e.target.files)}
          />
        </CardContent>
      </Card>

      {files.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No files yet"
          description="Upload PDFs, images, or worksheets to organize them by class."
        />
      ) : (
        <div className="grid gap-2 md:grid-cols-2">
          {files.map((f) => (
            <FileRowItem
              key={f.id}
              file={f}
              onDelete={() => setConfirmDeleteId(f.id)}
              onPreview={async () => {
                const url = await getSchoolFileSignedUrl(f.path);
                if (url) window.open(url, "_blank");
              }}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!confirmDeleteId}
        onOpenChange={(v) => !v && setConfirmDeleteId(null)}
        title="Delete file?"
        description="This permanently removes the file from storage."
        onConfirm={async () => {
          if (!confirmDeleteId) return;
          await handleDelete(confirmDeleteId);
        }}
      />
    </div>
  );
}

function FileRowItem({
  file,
  onDelete,
  onPreview,
}: {
  file: FileRow;
  onDelete: () => void;
  onPreview: () => void;
}) {
  const isImage = file.mime?.startsWith("image/");
  const Icon = isImage ? ImageIcon : FileIcon;
  return (
    <Card>
      <CardContent className="flex items-center gap-3 py-3">
        <Icon className="size-5 text-muted-foreground" />
        <div className="min-w-0 flex-1">
          <button
            onClick={onPreview}
            className="line-clamp-1 text-left text-sm font-medium hover:underline"
          >
            {file.name}
          </button>
          <div className="text-xs text-muted-foreground">
            {file.folder} · {file.size ? `${(file.size / 1024).toFixed(0)} KB` : "—"} ·{" "}
            {format(new Date(file.created_at), "MMM d")}
          </div>
        </div>
        <Button size="icon-sm" variant="ghost" onClick={onDelete}>
          <Trash2 className="size-4 text-destructive" />
        </Button>
      </CardContent>
    </Card>
  );
}

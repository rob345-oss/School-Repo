"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { uploadTrainingFile, deleteRow } from "@/app/actions/training";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { IM } from "@/lib/ironman-paths";

export function FilesClient({
  initial,
}: {
  initial: Record<string, unknown>[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Upload</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="max-w-md space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              start(async () => {
                try {
                  await uploadTrainingFile(fd);
                  toast.success("Uploaded");
                  e.currentTarget.reset();
                  router.refresh();
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : "Upload failed");
                }
              });
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" name="title" required placeholder="Race registration" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="file_category">Category</Label>
              <Input
                id="file_category"
                name="file_category"
                placeholder="receipt, medical, travel…"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="file">File</Label>
              <Input id="file" name="file" type="file" required />
            </div>
            <Button type="submit" disabled={pending}>
              Upload
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your files</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {initial.length === 0 ? (
            <p className="text-muted-foreground">No uploads yet.</p>
          ) : (
            initial.map((f) => (
              <div
                key={String(f.id)}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
              >
                <div>
                  <p className="font-medium">{String(f.title)}</p>
                  <p className="text-muted-foreground text-xs">
                    {String(f.file_category ?? "—")} · {String(f.storage_path)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={pending}
                  onClick={() => {
                    if (
                      !confirm(
                        "Delete metadata only? Remove file from storage in dashboard if needed.",
                      )
                    )
                      return;
                    start(async () => {
                      try {
                        await deleteRow("uploaded_files", String(f.id), [`${IM}/files`]);
                        toast.success("Removed");
                        router.refresh();
                      } catch (e) {
                        toast.error(e instanceof Error ? e.message : "Failed");
                      }
                    });
                  }}
                >
                  Remove record
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

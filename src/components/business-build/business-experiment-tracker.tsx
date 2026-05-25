"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

import {
  actionCreateExperiment,
  actionDeleteExperiment,
  actionUpdateExperiment,
} from "@/app/(app)/growth/business-build/actions";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type {
  BusinessDistributionChannel,
  BusinessExperiment,
  BusinessExperimentStatus,
} from "@/types/business-build";

const EST: BusinessExperimentStatus[] = [
  "planned",
  "running",
  "completed",
  "abandoned",
];

export function BusinessExperimentTracker({
  experiments,
  channels,
}: {
  experiments: BusinessExperiment[];
  channels: BusinessDistributionChannel[];
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [edit, setEdit] = React.useState<BusinessExperiment | null>(null);

  async function refresh() {
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" className="gap-1" onClick={() => setOpen(true)}>
          <Plus className="size-3.5" /> New experiment
        </Button>
      </div>

      {experiments.length === 0 ? (
        <Card className="growth-os-root border-dashed border-[var(--growth-surface-border)]">
          <CardContent className="py-10 text-center text-sm text-[var(--growth-ink-muted)]">
            Run cheap tests: landing variants, outreach scripts, ad creatives. Log hypothesis and
            metric before you ship the experiment.
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--growth-surface-border)]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Metric</th>
                <th className="px-3 py-2">Result</th>
                <th className="w-24 px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {experiments.map((ex) => (
                <tr key={ex.id} className="border-b last:border-0 hover:bg-muted/30">
                  <td className="px-3 py-2 font-medium">{ex.name}</td>
                  <td className="px-3 py-2 text-xs capitalize">{ex.status}</td>
                  <td className="px-3 py-2 text-xs text-muted-foreground">{ex.metric_tracked ?? "—"}</td>
                  <td className="max-w-[200px] truncate px-3 py-2 text-xs">{ex.current_result ?? "—"}</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1">
                      <Button size="icon-sm" variant="ghost" onClick={() => setEdit(ex)}>
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        className="text-destructive"
                        onClick={async () => {
                          if (!confirm("Delete experiment?")) return;
                          try {
                            await actionDeleteExperiment(ex.id);
                            toast.success("Deleted");
                            await refresh();
                          } catch {
                            toast.error("Failed");
                          }
                        }}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New experiment</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-3"
            action={async (fd) => {
              try {
                await actionCreateExperiment(fd);
                toast.success("Created");
                setOpen(false);
                await refresh();
              } catch {
                toast.error("Failed");
              }
            }}
          >
            <Label htmlFor="ex-name">Name *</Label>
            <Input id="ex-name" name="name" required />
            <Label htmlFor="ex-hyp">Hypothesis</Label>
            <Textarea id="ex-hyp" name="hypothesis" rows={2} />
            <div>
              <Label>Linked channel (optional)</Label>
              <select
                name="distribution_channel_id"
                className="mt-1 flex h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                defaultValue=""
              >
                <option value="">— None —</option>
                {channels.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.channel_label ?? c.channel_kind}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Status</Label>
              <select name="status" className="mt-1 flex h-9 w-full rounded-md border px-2 text-sm" defaultValue="planned">
                {EST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <Label htmlFor="ex-met">Metric tracked</Label>
            <Input id="ex-met" name="metric_tracked" />
            <Label htmlFor="ex-res">Current result</Label>
            <Input id="ex-res" name="current_result" />
            <Label htmlFor="ex-next">Next action</Label>
            <Input id="ex-next" name="next_action" />
            <Label htmlFor="ex-notes">Notes</Label>
            <Textarea id="ex-notes" name="notes" rows={2} />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {edit ? (
        <Dialog open onOpenChange={(o) => !o && setEdit(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit experiment</DialogTitle>
            </DialogHeader>
            <ExperimentEdit
              ex={edit}
              channels={channels}
              onSave={async (patch) => {
                await actionUpdateExperiment(edit.id, patch);
                toast.success("Saved");
                setEdit(null);
                await refresh();
              }}
              onCancel={() => setEdit(null)}
            />
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}

function ExperimentEdit({
  ex,
  channels,
  onSave,
  onCancel,
}: {
  ex: BusinessExperiment;
  channels: BusinessDistributionChannel[];
  onSave: (p: Record<string, unknown>) => Promise<void>;
  onCancel: () => void;
}) {
  const [status, setStatus] = React.useState(ex.status);
  const [ch, setCh] = React.useState(ex.distribution_channel_id ?? "");

  return (
    <form
      className="space-y-3"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        try {
          await onSave({
            name: String(fd.get("name") ?? "").trim(),
            hypothesis: String(fd.get("hypothesis") ?? "").trim() || null,
            status,
            metric_tracked: String(fd.get("metric_tracked") ?? "").trim() || null,
            current_result: String(fd.get("current_result") ?? "").trim() || null,
            next_action: String(fd.get("next_action") ?? "").trim() || null,
            notes: String(fd.get("notes") ?? "").trim() || null,
            distribution_channel_id: ch && ch !== "__none__" ? ch : null,
          });
        } catch {
          toast.error("Save failed");
        }
      }}
    >
      <Label htmlFor="ee-name">Name *</Label>
      <Input id="ee-name" name="name" required defaultValue={ex.name} />
      <Label htmlFor="ee-hyp">Hypothesis</Label>
      <Textarea id="ee-hyp" name="hypothesis" rows={2} defaultValue={ex.hypothesis ?? ""} />
      <Label>Status</Label>
      <Select value={status} onValueChange={(v) => { if (v) setStatus(v as BusinessExperimentStatus); }}>
        <SelectTrigger className="mt-1">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {EST.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Label>Channel</Label>
      <Select
        value={ch || "__none__"}
        onValueChange={(v) => setCh(v && v !== "__none__" ? v : "")}
      >
        <SelectTrigger className="mt-1">
          <SelectValue placeholder="None" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__none__">None</SelectItem>
          {channels.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.channel_label ?? c.channel_kind}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Label htmlFor="ee-met">Metric</Label>
      <Input id="ee-met" name="metric_tracked" defaultValue={ex.metric_tracked ?? ""} />
      <Label htmlFor="ee-res">Result</Label>
      <Input id="ee-res" name="current_result" defaultValue={ex.current_result ?? ""} />
      <Label htmlFor="ee-next">Next action</Label>
      <Input id="ee-next" name="next_action" defaultValue={ex.next_action ?? ""} />
      <Label htmlFor="ee-notes">Notes</Label>
      <Textarea id="ee-notes" name="notes" rows={2} defaultValue={ex.notes ?? ""} />
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </DialogFooter>
    </form>
  );
}

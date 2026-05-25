"use client";

import type { ReactNode } from "react";
import { useMemo, useState, useTransition } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import { upsertRow, deleteRow } from "@/app/actions/training";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type FieldDef = {
  key: string;
  label: string;
  type?:
    | "text"
    | "number"
    | "date"
    | "datetime-local"
    | "textarea"
    | "url"
    | "checkbox"
    | "select";
  /** When true, empty values block create/update with a toast. */
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
};

function preparePayload(
  fields: FieldDef[],
  form: Record<string, unknown>,
  jsonKeys: string[],
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  for (const f of fields) {
    let v = form[f.key];
    if (f.type === "number") {
      if (v === "" || v == null) v = null;
      else {
        const n = Number(v);
        v = Number.isFinite(n) ? n : null;
      }
    }
    if (f.type === "datetime-local" && typeof v === "string") {
      const t = v.trim();
      if (!t) v = null;
      else {
        const d = new Date(t);
        v = Number.isNaN(d.getTime()) ? null : d.toISOString();
      }
    }
    if (f.type === "checkbox") v = Boolean(v);
    if (typeof v === "string" && v.trim() === "" && f.key !== "body") v = null;
    if (f.key === "tags" && typeof v === "string") {
      v = v
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (jsonKeys.includes(f.key) && typeof v === "string") {
      const t = v.trim();
      if (!t) v = [];
      else {
        try {
          v = JSON.parse(t);
        } catch {
          v = [];
        }
      }
    }
    payload[f.key] = v;
  }
  return payload;
}

function FormFields({
  fields,
  form,
  setForm,
}: {
  fields: FieldDef[];
  form: Record<string, unknown>;
  setForm: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
}) {
  return (
    <>
      {fields.map((f) => (
        <div className="space-y-2" key={f.key}>
          <Label>{f.label}</Label>
          {f.type === "textarea" ? (
            <Textarea
              value={String(form[f.key] ?? "")}
              onChange={(e) =>
                setForm((s) => ({ ...s, [f.key]: e.target.value }))
              }
              placeholder={f.placeholder}
              rows={3}
            />
          ) : f.type === "checkbox" ? (
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(form[f.key])}
                onChange={(e) =>
                  setForm((s) => ({ ...s, [f.key]: e.target.checked }))
                }
              />
              Yes
            </label>
          ) : f.type === "select" && f.options ? (
            <select
              className="border-input bg-background flex h-10 w-full rounded-md border px-3 py-2 text-sm"
              value={String(form[f.key] ?? "")}
              onChange={(e) =>
                setForm((s) => ({ ...s, [f.key]: e.target.value }))
              }
            >
              <option value="">—</option>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : (
            <Input
              type={f.type ?? "text"}
              value={form[f.key] == null ? "" : String(form[f.key])}
              onChange={(e) =>
                setForm((s) => ({ ...s, [f.key]: e.target.value }))
              }
              placeholder={f.placeholder}
            />
          )}
        </div>
      ))}
    </>
  );
}

export function SimpleCrudPage({
  title,
  description,
  table,
  rows,
  fields,
  revalidatePaths,
  jsonKeys = [],
  fixedValues,
  createInSheet = false,
  initialSheetOpen = false,
  initialCreateForm,
  omitNullKeys = false,
  dialogClassName,
  rowExtraActions,
}: {
  title: string;
  description?: string;
  table: string;
  rows: Record<string, unknown>[];
  fields: FieldDef[];
  revalidatePaths: string[];
  jsonKeys?: string[];
  /** Merged into every create/update (e.g. parent plan_id). */
  fixedValues?: Record<string, unknown>;
  /** When true, add/edit opens a dialog instead of an inline card. */
  createInSheet?: boolean;
  /** Open the create dialog on mount (e.g. `?new=1` from dashboard). */
  initialSheetOpen?: boolean;
  /** Defaults merged when opening the create dialog (client-only). */
  initialCreateForm?: Record<string, unknown>;
  /** Strip null/undefined keys before save so DB column defaults apply. */
  omitNullKeys?: boolean;
  dialogClassName?: string;
  /** Extra controls rendered per row (e.g. quick actions), after field summary. */
  rowExtraActions?: (row: Record<string, unknown>) => ReactNode;
}) {
  const [form, setForm] = useState<Record<string, unknown>>(() =>
    createInSheet && initialSheetOpen && initialCreateForm
      ? { ...initialCreateForm }
      : {},
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [sheetOpen, setSheetOpen] = useState(
    () => Boolean(createInSheet && initialSheetOpen),
  );

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => {
      const ta = String(a.updated_at ?? a.created_at ?? a.logged_at ?? "");
      const tb = String(b.updated_at ?? b.created_at ?? b.logged_at ?? "");
      return tb.localeCompare(ta);
    });
  }, [rows]);

  function startEdit(row: Record<string, unknown>) {
    setEditingId(String(row.id));
    const next: Record<string, unknown> = { ...row };
    for (const f of fields) {
      if (f.type === "datetime-local" && typeof next[f.key] === "string") {
        const dt = new Date(next[f.key] as string);
        if (!Number.isNaN(dt.getTime())) {
          next[f.key] = format(dt, "yyyy-MM-dd'T'HH:mm");
        }
      }
    }
    if (jsonKeys.length) {
      for (const k of jsonKeys) {
        if (next[k] != null) next[k] = JSON.stringify(next[k], null, 2);
      }
    }
    if (next.tags && Array.isArray(next.tags)) {
      next.tags = (next.tags as string[]).join(", ");
    }
    setForm(next);
    if (createInSheet) setSheetOpen(true);
  }

  function reset() {
    setEditingId(null);
    setForm({});
  }

  function openNewSheet() {
    setEditingId(null);
    setForm({ ...(initialCreateForm ?? {}) });
    setSheetOpen(true);
  }

  function onSheetOpenChange(open: boolean) {
    setSheetOpen(open);
    if (!open) reset();
  }

  function submit() {
    start(async () => {
      try {
        for (const f of fields) {
          if (!f.required) continue;
          const raw = form[f.key];
          if (raw === "" || raw == null) {
            toast.error(`${f.label} is required.`);
            return;
          }
          if (f.type === "number") {
            const n = Number(raw);
            if (!Number.isFinite(n)) {
              toast.error(`${f.label} must be a valid number.`);
              return;
            }
          }
        }
        let payload: Record<string, unknown> = {
          ...fixedValues,
          ...preparePayload(fields, form, jsonKeys),
        };
        if (omitNullKeys) {
          payload = Object.fromEntries(
            Object.entries(payload).filter(
              ([, val]) => val !== null && val !== undefined,
            ),
          );
        }
        await upsertRow(table, editingId, payload, revalidatePaths);
        toast.success(editingId ? "Updated" : "Created");
        reset();
        if (createInSheet) setSheetOpen(false);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed");
      }
    });
  }

  function remove(id: string) {
    if (!confirm("Delete this record?")) return;
    start(async () => {
      try {
        await deleteRow(table, id, revalidatePaths);
        toast.success("Deleted");
        if (editingId === id) reset();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed");
      }
    });
  }

  const formActions = (
    <div className="flex flex-wrap gap-2 sm:col-span-2">
      <Button type="button" onClick={submit} disabled={pending}>
        {editingId ? "Save" : "Create"}
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          reset();
          if (createInSheet) setSheetOpen(false);
        }}
      >
        {createInSheet ? "Cancel" : "Clear"}
      </Button>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {description ? (
            <p className="text-muted-foreground mt-1 text-sm">{description}</p>
          ) : null}
        </div>
        {createInSheet ? (
          <Button
            type="button"
            className="shrink-0 gap-2"
            onClick={openNewSheet}
          >
            <Plus className="size-4" />
            Add new
          </Button>
        ) : null}
      </div>

      {createInSheet ? (
        <Dialog open={sheetOpen} onOpenChange={onSheetOpenChange}>
          <DialogContent
            showCloseButton
            className={cn(
              "flex max-h-[min(90vh,720px)] w-full max-w-lg flex-col gap-0 overflow-y-auto sm:max-w-xl",
              dialogClassName,
            )}
          >
            <DialogHeader className="border-b pb-4 text-left">
              <DialogTitle>
                {editingId ? "Edit entry" : "Add new entry"}
              </DialogTitle>
              <DialogDescription>
                {editingId
                  ? "Update fields below, then save."
                  : "Fill in what you know — you can edit later."}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-3 p-1 pt-4 sm:grid-cols-2">
              <FormFields fields={fields} form={form} setForm={setForm} />
              {formActions}
            </div>
          </DialogContent>
        </Dialog>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{editingId ? "Edit" : "Add new"}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <FormFields fields={fields} form={form} setForm={setForm} />
            {formActions}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Records</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {sorted.length === 0 ? (
            <p className="text-muted-foreground text-sm">No records yet.</p>
          ) : (
            sorted.map((r) => (
              <div
                key={String(r.id)}
                className="space-y-2 rounded-lg border p-3 text-sm"
              >
                <div className="grid gap-1 sm:grid-cols-2">
                  {fields.slice(0, 8).map((f) => {
                    const val = r[f.key];
                    let text: string;
                    if (f.key === "tags" && Array.isArray(val)) {
                      text = (val as string[]).join(", ");
                    } else if (
                      f.type === "datetime-local" &&
                      val &&
                      typeof val === "string"
                    ) {
                      const d = new Date(val);
                      text = Number.isNaN(d.getTime())
                        ? "—"
                        : format(d, "MMM d, yyyy · h:mm a");
                    } else {
                      text = String(val ?? "—");
                    }
                    return (
                      <p key={f.key}>
                        <span className="text-muted-foreground">{f.label}: </span>
                        {text}
                      </p>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-2">
                  {rowExtraActions ? rowExtraActions(r) : null}
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => startEdit(r)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => remove(String(r.id))}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

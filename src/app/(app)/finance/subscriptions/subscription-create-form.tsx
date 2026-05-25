"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FormField } from "@/components/finance/form-field";
import { createFinanceSubscription } from "@/lib/finance/mutations";
import type {
  FinanceCategory,
  FinanceRecurringFrequency,
  FinanceSubscriptionStatus,
} from "@/types/finance";

const FREQUENCIES: FinanceRecurringFrequency[] = [
  "weekly",
  "biweekly",
  "monthly",
  "quarterly",
  "semiannual",
  "annual",
  "custom",
];

const STATUSES: FinanceSubscriptionStatus[] = ["keep", "review", "cancel"];

export function SubscriptionCreateForm({
  categories,
}: {
  categories: FinanceCategory[];
}) {
  const router = useRouter();
  const [serviceName, setServiceName] = React.useState("");
  const [monthlyEq, setMonthlyEq] = React.useState("");
  const [billingFrequency, setBillingFrequency] =
    React.useState<FinanceRecurringFrequency>("monthly");
  const [nextBilling, setNextBilling] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [cancellationUrl, setCancellationUrl] = React.useState("");
  const [importance, setImportance] = React.useState("");
  const [usage, setUsage] = React.useState("");
  const [status, setStatus] = React.useState<FinanceSubscriptionStatus>("review");
  const [notes, setNotes] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const eq = Number(monthlyEq);
    if (!Number.isFinite(eq)) {
      setError("Monthly equivalent must be a number.");
      return;
    }
    const ir =
      importance.trim() === "" ? null : Number(importance);
    const ur = usage.trim() === "" ? null : Number(usage);
    if (
      ir !== null &&
      (!Number.isFinite(ir) || ir < 1 || ir > 5)
    ) {
      setError("Importance must be between 1 and 5.");
      return;
    }
    if (
      ur !== null &&
      (!Number.isFinite(ur) || ur < 1 || ur > 5)
    ) {
      setError("Usage must be between 1 and 5.");
      return;
    }
    setPending(true);
    try {
      await createFinanceSubscription({
        service_name: serviceName,
        monthly_equivalent: eq,
        billing_frequency: billingFrequency,
        next_billing_on: nextBilling.trim() || null,
        category_id: categoryId || null,
        cancellation_url: cancellationUrl.trim() || null,
        importance_rating: ir,
        usage_rating: ur,
        status,
        notes: notes.trim() || null,
      });
      setServiceName("");
      setMonthlyEq("");
      setNextBilling("");
      setCategoryId("");
      setCancellationUrl("");
      setImportance("");
      setUsage("");
      setNotes("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="finance-panel-surface space-y-4 rounded-2xl p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold tracking-tight">Add subscription</h2>
        <Button type="submit" disabled={pending} size="sm" className="rounded-full">
          {pending ? "Saving…" : "Create subscription"}
        </Button>
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Service name">
          <Input
            required
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
          />
        </FormField>
        <FormField label="Monthly equivalent">
          <Input
            required
            type="number"
            step="0.01"
            value={monthlyEq}
            onChange={(e) => setMonthlyEq(e.target.value)}
          />
        </FormField>
        <FormField label="Billing frequency">
          <Select
            value={billingFrequency}
            onValueChange={(v) => {
              if (v) setBillingFrequency(v as FinanceRecurringFrequency);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FREQUENCIES.map((f) => (
                <SelectItem key={f} value={f}>
                  {f}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField label="Next billing date">
          <Input
            type="date"
            value={nextBilling}
            onChange={(e) => setNextBilling(e.target.value)}
          />
        </FormField>
        <FormField label="Category">
          <Select
            value={categoryId || "__none__"}
            onValueChange={(v) => setCategoryId(v === "__none__" ? "" : v ?? "")}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Optional" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">None</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.group_key} · {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField label="Status">
          <Select
            value={status}
            onValueChange={(v) => {
              if (v) setStatus(v as FinanceSubscriptionStatus);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField label="Cancellation URL">
          <Input
            type="url"
            value={cancellationUrl}
            onChange={(e) => setCancellationUrl(e.target.value)}
          />
        </FormField>
        <FormField label="Importance (1–5)">
          <Input
            type="number"
            min={1}
            max={5}
            value={importance}
            onChange={(e) => setImportance(e.target.value)}
          />
        </FormField>
        <FormField label="Usage (1–5)">
          <Input
            type="number"
            min={1}
            max={5}
            value={usage}
            onChange={(e) => setUsage(e.target.value)}
          />
        </FormField>
        <FormField label="Notes" className="md:col-span-2">
          <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
        </FormField>
      </div>
    </form>
  );
}

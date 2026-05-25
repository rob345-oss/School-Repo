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
import { createFinanceDebt } from "@/lib/finance/mutations";
import type { FinanceDebtKind, FinanceDebtStrategy } from "@/types/finance";

const STRATEGIES: FinanceDebtStrategy[] = ["snowball", "avalanche", "custom"];

export function DebtCreateForm({
  accounts,
}: {
  accounts: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [kind, setKind] = React.useState<FinanceDebtKind>("i_owe");
  const [name, setName] = React.useState("");
  const [originalBalance, setOriginalBalance] = React.useState("");
  const [currentBalance, setCurrentBalance] = React.useState("");
  const [interestRate, setInterestRate] = React.useState("");
  const [minimumPayment, setMinimumPayment] = React.useState("");
  const [dueDay, setDueDay] = React.useState("");
  const [payoffStrategy, setPayoffStrategy] =
    React.useState<FinanceDebtStrategy>("avalanche");
  const [linkedAccountId, setLinkedAccountId] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const orig = Number(originalBalance);
    const cur = Number(currentBalance);
    if (!Number.isFinite(orig) || !Number.isFinite(cur)) {
      setError("Original and current balance must be numbers.");
      return;
    }
    let apr: number | null = null;
    let minPay: number | null = null;
    if (kind === "i_owe") {
      apr = interestRate.trim() === "" ? null : Number(interestRate);
      if (apr !== null && !Number.isFinite(apr)) {
        setError("APR must be a number.");
        return;
      }
      minPay = minimumPayment.trim() === "" ? null : Number(minimumPayment);
      if (minPay !== null && !Number.isFinite(minPay)) {
        setError("Minimum payment must be a number.");
        return;
      }
    }
    let due: number | null = null;
    if (kind === "i_owe") {
      due = dueDay.trim() === "" ? null : Number(dueDay);
      if (due !== null && (!Number.isFinite(due) || due < 1 || due > 31)) {
        setError("Due day must be between 1 and 31.");
        return;
      }
    }
    setPending(true);
    try {
      if (kind === "owed_to_me") {
        await createFinanceDebt({
          kind: "owed_to_me",
          name,
          original_balance: orig,
          current_balance: cur,
          interest_rate: null,
          minimum_payment: null,
          due_day: null,
          payoff_strategy: "custom",
          linked_account_id: linkedAccountId || null,
          notes: notes.trim() || null,
        });
      } else {
        await createFinanceDebt({
          kind: "i_owe",
          name,
          original_balance: orig,
          current_balance: cur,
          interest_rate: apr,
          minimum_payment: minPay,
          due_day: due,
          payoff_strategy: payoffStrategy,
          linked_account_id: linkedAccountId || null,
          notes: notes.trim() || null,
        });
      }
      setName("");
      setOriginalBalance("");
      setCurrentBalance("");
      setInterestRate("");
      setMinimumPayment("");
      setDueDay("");
      setLinkedAccountId("");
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
        <h2 className="text-sm font-semibold tracking-tight">
          {kind === "owed_to_me" ? "Record receivable" : "Add debt"}
        </h2>
        <Button type="submit" disabled={pending} size="sm" className="rounded-full">
          {pending ? "Saving…" : kind === "owed_to_me" ? "Save receivable" : "Create debt"}
        </Button>
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2">
        <FormField label="Type" className="md:col-span-2">
          <Select
            value={kind}
            onValueChange={(v) => {
              if (v === "i_owe" || v === "owed_to_me") setKind(v);
            }}
          >
            <SelectTrigger className="w-full max-w-md">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="i_owe">I owe this (debt)</SelectItem>
              <SelectItem value="owed_to_me">Someone owes me</SelectItem>
            </SelectContent>
          </Select>
        </FormField>
        <FormField label={kind === "owed_to_me" ? "Who owes you" : "Name"}>
          <Input required value={name} onChange={(e) => setName(e.target.value)} />
        </FormField>
        {kind === "i_owe" ? (
          <FormField label="Payoff strategy">
            <Select
              value={payoffStrategy}
              onValueChange={(v) => {
                if (v) setPayoffStrategy(v as FinanceDebtStrategy);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STRATEGIES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        ) : (
          <div aria-hidden className="hidden md:block" />
        )}
        <FormField
          label={kind === "owed_to_me" ? "Original amount lent" : "Original balance"}
        >
          <Input
            required
            type="number"
            step="0.01"
            value={originalBalance}
            onChange={(e) => setOriginalBalance(e.target.value)}
          />
        </FormField>
        <FormField
          label={kind === "owed_to_me" ? "Still outstanding" : "Current balance"}
        >
          <Input
            required
            type="number"
            step="0.01"
            value={currentBalance}
            onChange={(e) => setCurrentBalance(e.target.value)}
          />
        </FormField>
        {kind === "i_owe" ? (
          <>
            <FormField label="APR %">
              <Input
                type="number"
                step="0.001"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
              />
            </FormField>
            <FormField label="Minimum payment">
              <Input
                type="number"
                step="0.01"
                value={minimumPayment}
                onChange={(e) => setMinimumPayment(e.target.value)}
              />
            </FormField>
            <FormField label="Due day (1–31)">
              <Input
                type="number"
                min={1}
                max={31}
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
              />
            </FormField>
          </>
        ) : null}
        <FormField label="Linked account">
          <Select
            value={linkedAccountId || "__none__"}
            onValueChange={(v) => setLinkedAccountId(v === "__none__" ? "" : v ?? "")}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Optional" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">None</SelectItem>
              {accounts.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField label="Notes" className="md:col-span-2">
          <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
        </FormField>
      </div>
    </form>
  );
}

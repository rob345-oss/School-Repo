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
import { createFinanceTransaction } from "@/lib/finance/mutations";
import type { FinanceCategory, FinanceTransactionType } from "@/types/finance";

export function TransactionCreateForm({
  categories,
  accounts,
}: {
  categories: FinanceCategory[];
  accounts: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [accountId, setAccountId] = React.useState(accounts[0]?.id ?? "");
  const [occurredOn, setOccurredOn] = React.useState(
    new Date().toISOString().slice(0, 10),
  );
  const [description, setDescription] = React.useState("");
  const [amount, setAmount] = React.useState("");
  const [type, setType] = React.useState<FinanceTransactionType>("expense");
  const [categoryId, setCategoryId] = React.useState<string>("");
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => {
    if (!accountId && accounts[0]) setAccountId(accounts[0].id);
  }, [accounts, accountId]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!accountId) return;
    const raw = Number(amount);
    if (!Number.isFinite(raw)) return;
    const signed =
      type === "expense" ? -Math.abs(raw) : type === "income" ? Math.abs(raw) : raw;
    setPending(true);
    try {
      await createFinanceTransaction({
        account_id: accountId,
        occurred_on: occurredOn,
        description,
        amount: signed,
        type,
        category_id: categoryId || null,
      });
      setDescription("");
      setAmount("");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  if (!accounts.length) {
    return (
      <p className="text-sm text-muted-foreground">
        Add an account first to post transactions.
      </p>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="finance-panel-surface space-y-4 rounded-2xl p-4 sm:p-5"
    >
      <h2 className="text-sm font-semibold tracking-tight">Quick add</h2>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <FormField label="Account">
          <Select
            value={accountId}
            onValueChange={(v) => setAccountId(v ?? "")}
          >
            <SelectTrigger>
              <SelectValue placeholder="Account" />
            </SelectTrigger>
            <SelectContent>
              {accounts.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField label="Date">
          <Input
            type="date"
            required
            value={occurredOn}
            onChange={(e) => setOccurredOn(e.target.value)}
          />
        </FormField>
        <FormField label="Type">
          <Select
            value={type}
            onValueChange={(v) => {
              if (v) setType(v as FinanceTransactionType);
            }}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="expense">Expense</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="transfer">Transfer</SelectItem>
              <SelectItem value="adjustment">Adjustment</SelectItem>
            </SelectContent>
          </Select>
        </FormField>
        <FormField label="Description">
          <Input
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </FormField>
        <FormField label="Amount" hint="Expense is stored as negative automatically.">
          <Input
            type="number"
            step="0.01"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </FormField>
        <FormField label="Category">
          <Select
            value={categoryId || "__none__"}
            onValueChange={(v) =>
              setCategoryId(v == null || v === "__none__" ? "" : v)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Optional" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__none__">Uncategorized</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.group_key} · {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      </div>
      <Button type="submit" disabled={pending} className="rounded-full">
        {pending ? "Saving…" : "Add transaction"}
      </Button>
    </form>
  );
}

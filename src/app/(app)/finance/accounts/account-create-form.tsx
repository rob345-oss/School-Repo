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
import { createFinanceAccount } from "@/lib/finance/mutations";
import type { FinanceAccountType } from "@/types/finance";

const TYPES: FinanceAccountType[] = [
  "checking",
  "savings",
  "credit_card",
  "cash",
  "investment",
  "loan",
  "mortgage",
  "student_loan",
  "business",
  "other_asset",
  "other_liability",
];

export function AccountCreateForm() {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [type, setType] = React.useState<FinanceAccountType>("checking");
  const [institution, setInstitution] = React.useState("");
  const [currency, setCurrency] = React.useState("");
  const [balance, setBalance] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const cur = Number(balance);
    if (!Number.isFinite(cur)) {
      setError("Current balance must be a valid number.");
      return;
    }
    const cc = currency.trim();
    if (!cc) {
      setError("Currency is required (e.g. USD).");
      return;
    }
    setPending(true);
    try {
      await createFinanceAccount({
        name,
        type,
        institution: institution.trim() || null,
        currency: cc,
        current_balance: cur,
        starting_balance: cur,
      });
      setName("");
      setInstitution("");
      setCurrency("");
      setBalance("");
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="finance-panel-surface space-y-4 rounded-2xl p-4 sm:p-5"
    >
      <h2 className="text-sm font-semibold tracking-tight">Add account</h2>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Name">
          <Input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Primary checking"
          />
        </FormField>
        <FormField label="Type">
          <Select
            value={type}
            onValueChange={(v) => {
              if (v) setType(v as FinanceAccountType);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TYPES.map((t) => (
                <SelectItem key={t} value={t}>
                  {t.replace(/_/g, " ")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField label="Institution (optional)">
          <Input
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="Bank or broker"
          />
        </FormField>
        <FormField label="Currency" hint="ISO code, e.g. USD">
          <Input
            required
            value={currency}
            onChange={(e) => setCurrency(e.target.value.toUpperCase())}
            maxLength={8}
          />
        </FormField>
        <FormField label="Current balance" hint="Major units (same as starting balance)">
          <Input
            required
            type="number"
            step="0.01"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
          />
        </FormField>
      </div>
      <Button type="submit" disabled={pending} className="rounded-full">
        {pending ? "Saving…" : "Create account"}
      </Button>
    </form>
  );
}

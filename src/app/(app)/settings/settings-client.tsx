"use client";

import * as React from "react";
import { useTheme } from "@teispace/next-themes";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/app/page-header";
import { signOut } from "@/app/actions";

export function SettingsClient({ email }: { email: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <div>
      <PageHeader title="Settings" description="Account and preferences." />
      <div className="grid gap-4 md:max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-4">
            <div className="flex-1">
              <div className="text-sm font-medium">{email}</div>
              <div className="text-xs text-muted-foreground">Signed in</div>
            </div>
            <Button
              variant="destructive"
              onClick={async () => {
                await signOut();
                toast.info("Signed out");
              }}
            >
              Sign out
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Appearance</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Label>Theme</Label>
            <Select value={theme ?? "system"} onValueChange={(v) => v && setTheme(v)}>
              <SelectTrigger className="w-[200px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="system">System</SelectItem>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

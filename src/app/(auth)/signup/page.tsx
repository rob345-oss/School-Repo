"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignupPage() {
  const router = useRouter();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      toast.error("Use at least 8 characters for your password");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setLoading(false);
      toast.error(error.message);
      return;
    }

    if (!data.user) {
      setLoading(false);
      toast.error("Sign up did not create a user. Try again or check Supabase Auth logs.");
      return;
    }

    async function goToDashboard(message: string) {
      toast.success(message);
      router.push("/dashboard");
      router.refresh();
    }

    if (data.session) {
      setLoading(false);
      await goToDashboard("Welcome! Your account is ready.");
      return;
    }

    // signUp often returns no session even when email confirmation is off; sign in immediately.
    const { data: signInData, error: signInError } =
      await supabase.auth.signInWithPassword({ email, password });

    setLoading(false);

    if (!signInError && signInData.session) {
      await goToDashboard("Welcome! Your account is ready.");
      return;
    }

    const msg = signInError?.message ?? "";
    if (/confirm|verified|not confirmed/i.test(msg)) {
      toast.success("Check your email to confirm your account, then sign in.");
      router.push("/login");
      return;
    }

    toast.message(
      "Account created",
      signInError
        ? { description: `${signInError.message} You can try signing in below.` }
        : { description: "Sign in with the password you just chose." }
    );
    router.push("/login");
  }

  return (
    <Card className="border-0 shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl">Create your workspace</CardTitle>
        <CardDescription>
          One account for classes, notes, deadlines, and study tools.
        </CardDescription>
      </CardHeader>
      <form onSubmit={onSubmit}>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating…" : "Sign up"}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-primary underline">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}

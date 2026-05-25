import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getDevUserId, isAuthDisabled } from "@/lib/auth-mode";

/** Used only in development when no real user id is configured. */
const FALLBACK_DEV_USER_ID = "00000000-0000-4000-8000-000000000001";

function buildDevUserStub(id: string, email?: string | null): User {
  const now = new Date().toISOString();
  return {
    id,
    aud: "authenticated",
    role: "authenticated",
    email: email ?? process.env.AUTH_DEV_EMAIL ?? "dev@local.test",
    email_confirmed_at: now,
    phone: "",
    confirmed_at: now,
    last_sign_in_at: now,
    app_metadata: {},
    user_metadata: {},
    identities: [],
    created_at: now,
    updated_at: now,
    is_anonymous: false,
  } as User;
}

/** Resolve dev user: explicit UUID, else lookup by AUTH_DEV_EMAIL via Admin API. */
const resolveDevUser = cache(async (): Promise<User> => {
  const preset = getDevUserId();
  if (preset) return buildDevUserStub(preset);

  const email = process.env.AUTH_DEV_EMAIL?.trim();
  if (!email) {
    if (process.env.NODE_ENV === "development") {
      return buildDevUserStub(FALLBACK_DEV_USER_ID);
    }
    throw new Error(
      "Auth disabled: set NEXT_PUBLIC_AUTH_DEV_USER_ID or AUTH_DEV_EMAIL in .env.local.",
    );
  }

  const admin = createAdminClient();
  let page = 1;
  const perPage = 200;
  while (page <= 10) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage });
    if (error) throw error;
    const u = data.users.find(
      (x) => x.email?.toLowerCase() === email.toLowerCase(),
    );
    if (u) return buildDevUserStub(u.id, u.email);
    if (data.users.length < perPage) break;
    page++;
  }

  throw new Error(
    `Auth disabled: no Supabase user found with email "${email}". Sign up once, then retry.`,
  );
});

async function ensureSessionUser(
  supabase: Awaited<ReturnType<typeof createClient>>,
): Promise<User | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function requireUser() {
  if (isAuthDisabled()) {
    const supabase = createAdminClient();
    const user = await resolveDevUser();
    return { supabase, user };
  }

  const supabase = await createClient();
  const user = await ensureSessionUser(supabase);
  if (!user) redirect("/login");
  return { supabase, user };
}

export async function getCurrentUser() {
  if (isAuthDisabled()) {
    const supabase = createAdminClient();
    const user = await resolveDevUser();
    return { supabase, user };
  }

  const supabase = await createClient();
  const user = await ensureSessionUser(supabase);
  return { supabase, user };
}

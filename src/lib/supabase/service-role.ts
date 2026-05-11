import { createClient } from "@supabase/supabase-js";

function supabaseHostProjectRef(supabaseUrl: string): string | undefined {
  try {
    const host = new URL(supabaseUrl).hostname;
    if (!host.endsWith(".supabase.co")) return undefined;
    const ref = host.replace(/\.supabase\.co$/u, "");
    return ref || undefined;
  } catch {
    return undefined;
  }
}

function jwtProjectRef(jwt: string): string | undefined {
  const parts = jwt.split(".");
  if (parts.length !== 3) return undefined;
  const b64 = parts[1];
  try {
    const json = Buffer.from(b64, "base64url").toString("utf8");
    const payload = JSON.parse(json) as { ref?: unknown };
    return typeof payload.ref === "string" ? payload.ref : undefined;
  } catch {
    try {
      const json = Buffer.from(b64, "base64").toString("utf8");
      const payload = JSON.parse(json) as { ref?: unknown };
      return typeof payload.ref === "string" ? payload.ref : undefined;
    } catch {
      return undefined;
    }
  }
}

/** Server-only. Bypasses RLS — use only with AUTH_DEV_USER_ID scoping in app code or solo dev DB. */
export function createServiceRoleClient() {
  // Prefer SUPABASE_URL: NEXT_PUBLIC_* can be compile-inlined from an older dev session (stale project ref).
  const url =
    process.env.SUPABASE_URL?.trim() ?? process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    throw new Error(
      "Missing SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) or SUPABASE_SERVICE_ROLE_KEY",
    );
  }

  const urlRef = supabaseHostProjectRef(url);
  const keyRef = jwtProjectRef(key);
  if (urlRef && keyRef && urlRef !== keyRef) {
    throw new Error(
      `SUPABASE_SERVICE_ROLE_KEY is for Supabase project "${keyRef}" but the Supabase URL is project "${urlRef}". Use keys from the same project (Dashboard → Settings → API). Prefer SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY on the server.`,
    );
  }

  return createClient(url, key);
}

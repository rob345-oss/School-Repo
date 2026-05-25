/** Local development: no login wall; re-enable auth before shipping. */

export function isAuthDisabled(): boolean {
  const v = process.env.NEXT_PUBLIC_AUTH_DISABLED?.trim().toLowerCase();
  if (process.env.NODE_ENV === "development") {
    if (v === "false" || v === "0" || v === "no") return false;
    return true;
  }
  return v === "true" || v === "1" || v === "yes";
}

/** UUID of an existing auth.users row — copy from Supabase Dashboard → Authentication → Users. */
export function getDevUserId(): string | undefined {
  const id = process.env.NEXT_PUBLIC_AUTH_DEV_USER_ID?.trim();
  return id || undefined;
}

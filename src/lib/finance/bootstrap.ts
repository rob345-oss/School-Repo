import { requireUser } from "@/lib/auth";

/** Idempotent default category tree for the signed-in user. */
export async function ensureFinanceCategories() {
  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("finance_seed_my_categories");
  if (error) {
    console.error("ensureFinanceCategories", error.message);
  }
}

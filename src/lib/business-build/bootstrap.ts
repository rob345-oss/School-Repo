import type { SupabaseClient } from "@supabase/supabase-js";

type SB = SupabaseClient;

export async function ensureBusinessBuildProfile(
  supabase: SB,
  userId: string,
): Promise<void> {
  const { data, error } = await supabase
    .from("business_build_profiles")
    .select("id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) {
    console.warn("[business-build] ensureBusinessBuildProfile read:", error.message);
    return;
  }
  if (data) return;
  const { error: ins } = await supabase.from("business_build_profiles").insert({
    user_id: userId,
    business_name: "My business",
  });
  if (ins) {
    console.warn("[business-build] ensureBusinessBuildProfile insert:", ins.message);
  }
}

import { IronmanNutritionTabs } from "./nutrition-tabs";
import { requireUser } from "@/lib/auth";

export default async function IronmanNutritionPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string; tab?: string }>;
}) {
  const { supabase, user } = await requireUser();

  const sp = await searchParams;
  const tab = sp.tab === "favorites" ? "favorites" : "logs";
  const wantNew = sp.new === "1";

  const [{ data: logs }, { data: favs }] = await Promise.all([
    supabase
      .from("nutrition_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("logged_at", { ascending: false }),
    supabase
      .from("favorite_meals")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <IronmanNutritionTabs
      logs={(logs ?? []) as Record<string, unknown>[]}
      favs={(favs ?? []) as Record<string, unknown>[]}
      defaultTab={tab}
      openCreateLogs={wantNew && tab === "logs"}
      openCreateFavs={wantNew && tab === "favorites"}
    />
  );
}

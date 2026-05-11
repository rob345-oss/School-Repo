import { ChecklistsClient } from "./checklists-client";
import { requireUser } from "@/lib/auth";

export default async function IronmanChecklistsPage({
  searchParams,
}: {
  searchParams: Promise<{ race?: string }>;
}) {
  const { supabase, user } = await requireUser();

  const sp = await searchParams;
  const { data: profile } = await supabase
    .from("profiles")
    .select("active_race_id")
    .eq("id", user.id)
    .maybeSingle();

  const { data: races } = await supabase
    .from("races")
    .select("id,name")
    .eq("user_id", user.id)
    .order("race_date", { ascending: true });

  const raceList = races ?? [];
  const raceId =
    sp.race && raceList.some((r) => r.id === sp.race)
      ? sp.race
      : profile?.active_race_id &&
          raceList.some((r) => r.id === profile.active_race_id)
        ? profile.active_race_id
        : raceList[0]?.id ?? null;

  const { data: items } = raceId
    ? await supabase
        .from("race_checklist_items")
        .select("id,section,title,checked,notes")
        .eq("user_id", user.id)
        .eq("race_id", raceId)
        .order("sort_order")
    : { data: [] };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Race checklists</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Per-race packing lists. Starter template is a starting point only — adjust for your race and rules.
        </p>
      </div>
      <ChecklistsClient
        races={raceList}
        raceId={raceId}
        items={
          (items ?? []) as {
            id: string;
            section: string;
            title: string;
            checked: boolean;
            notes: string | null;
          }[]
        }
      />
    </div>
  );
}

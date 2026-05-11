import { SettingsForm } from "./settings-form";
import { requireUser } from "@/lib/auth";

export default async function IronmanSettingsPage() {
  const { supabase, user } = await requireUser();

  const [{ data: profile }, { data: races }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("races").select("id,name,race_date").eq("user_id", user.id).order("race_date"),
  ]);

  return (
    <div className="max-w-lg space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Profile and active race used on the dashboard countdown.
        </p>
      </div>
      <SettingsForm
        profile={profile}
        races={(races ?? []) as { id: string; name: string; race_date: string }[]}
      />
    </div>
  );
}

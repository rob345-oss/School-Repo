import { requireUser } from "@/lib/auth";
import { SettingsClient } from "./settings-client";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const { user } = await requireUser();
  return <SettingsClient email={user.email ?? "anonymous"} />;
}

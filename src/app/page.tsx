import { redirect } from "next/navigation";

import { isAuthDisabled } from "@/lib/auth-mode";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  if (isAuthDisabled()) redirect("/dashboard");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/dashboard");
  redirect("/login");
}

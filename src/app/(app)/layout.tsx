import { AppShell } from "@/components/app/app-shell";

/** Auth-gated routes need request-time data; skip static prerender at build. */
export const dynamic = "force-dynamic";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AppShell>{children}</AppShell>;
}

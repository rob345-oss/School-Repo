import type { AppWorkspaceMode } from "@/store/app-mode-store";

export type WorkspaceChrome = "default" | "growth" | "ironman" | "finance";

/** Which workspace the current URL belongs to (school routes → default). */
export function workspaceChromeFromPathname(pathname: string): WorkspaceChrome {
  if (pathname.startsWith("/growth")) return "growth";
  if (pathname.startsWith("/ironman")) return "ironman";
  if (pathname.startsWith("/finance")) return "finance";
  return "default";
}

/** Maps URL workspace to the nav mode used by `navForMode` (school = default app). */
export function appWorkspaceModeFromPathname(pathname: string): AppWorkspaceMode {
  const c = workspaceChromeFromPathname(pathname);
  if (c === "default") return "school";
  return c;
}

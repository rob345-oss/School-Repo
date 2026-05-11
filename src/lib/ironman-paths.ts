/** Path prefix for Ironman Command Center routes (avoids colliding with school /calendar, /notes, …). */
export const IM = "/ironman" as const;

export function imPath(path: string): string {
  if (!path || path === "/") return IM;
  return path.startsWith(IM) ? path : `${IM}${path.startsWith("/") ? path : `/${path}`}`;
}

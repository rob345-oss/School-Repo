/**
 * Build a simple MLA web citation from fields.
 * Format: Author. "Title." Site Name, Day Month Year, URL.
 */
export function mlaCitation(input: {
  author?: string | null;
  title?: string | null;
  siteName?: string | null;
  url?: string | null;
  publishedOn?: string | null;
}): string {
  const parts: string[] = [];
  if (input.author) parts.push(`${input.author}.`);
  if (input.title) parts.push(`"${input.title}."`);
  if (input.siteName) parts.push(`${input.siteName},`);
  if (input.publishedOn) {
    const d = new Date(input.publishedOn);
    if (!isNaN(d.getTime())) {
      parts.push(
        `${d.getDate()} ${d.toLocaleString("en", {
          month: "short",
        })}. ${d.getFullYear()},`
      );
    }
  }
  if (input.url) parts.push(`${input.url}.`);
  return parts.join(" ").trim();
}

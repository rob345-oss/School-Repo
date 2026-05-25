import type { FinanceCategory } from "@/types/finance";

export function resolveCategoryLabel(
  categoryId: string | null,
  categories: FinanceCategory[],
): string {
  if (categoryId === null) return "Uncategorized";
  const c = categories.find((x) => x.id === categoryId);
  return c ? `${c.group_key} · ${c.name}` : categoryId;
}

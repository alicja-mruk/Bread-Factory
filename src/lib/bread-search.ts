import type { Bread } from '@/lib/types';

/** Case-insensitive match of the query against name, flour, notes, starter and ingredient names. */
export const filterBreads = (breads: Bread[], query: string): Bread[] => {
  const q = query.trim().toLowerCase();
  if (!q) return breads;
  return breads.filter((b) =>
    [b.title, b.flour, b.notes, b.starter, ...b.ingredients.map((i) => i.name)]
      .filter(Boolean)
      .some((s) => s!.toLowerCase().includes(q)),
  );
};

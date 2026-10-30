import type { Bread } from '@/lib/types';

export type Lineage = { ancestors: Bread[]; children: Bread[] };

export const buildLineage = (breads: Bread[], id: string): Lineage => {
  const byId = new Map(breads.map((b) => [b.id, b]));
  const ancestors: Bread[] = [];
  const seen = new Set([id]);
  let cursor = byId.get(id)?.parent_id ?? null;

  while (cursor && byId.has(cursor) && !seen.has(cursor)) {
    seen.add(cursor);
    ancestors.unshift(byId.get(cursor)!);
    cursor = byId.get(cursor)!.parent_id;
  }

  return {
    ancestors,
    children: breads
      .filter((b) => b.parent_id === id)
      .sort((a, b) => a.baked_on.localeCompare(b.baked_on)),
  };
};

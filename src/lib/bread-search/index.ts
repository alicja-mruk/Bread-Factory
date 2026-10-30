import type { Bread } from '@/lib/types';

export const filterBreads = (breads: Bread[], query: string): Bread[] => {
  const q = query.trim().toLowerCase();
  if (!q) return breads;

  return breads.filter((b) =>
    [b.title, b.flour, b.notes, b.starter, ...b.ingredients.map((i) => i.name)]
      .filter(Boolean)
      .some((s) => s!.toLowerCase().includes(q)),
  );
};

export const SORT_MODES = ['newest', 'rating', 'name'] as const;
export type SortMode = (typeof SORT_MODES)[number];

export type BreadFilters = {
  query: string;
  favoritesOnly: boolean;
  tag: string | null;
  sort: SortMode;
};

export const DEFAULT_FILTERS: BreadFilters = {
  query: '',
  favoritesOnly: false,
  tag: null,
  sort: 'newest',
};

const SORTERS: Record<SortMode, (a: Bread, b: Bread) => number> = {
  newest: (a, b) =>
    b.baked_on.localeCompare(a.baked_on) || b.created_at.localeCompare(a.created_at),
  rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.baked_on.localeCompare(a.baked_on),
  name: (a, b) => a.title.localeCompare(b.title),
};

export const applyFilters = (breads: Bread[], filters: BreadFilters): Bread[] =>
  filterBreads(breads, filters.query)
    .filter((b) => !filters.favoritesOnly || b.favorite)
    .filter((b) => !filters.tag || b.tags.includes(filters.tag))
    .sort(SORTERS[filters.sort]);

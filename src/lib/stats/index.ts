import type { Bread } from '@/lib/types';

export type MonthCount = { month: string; count: number };
export type TypeAverage = { type: string; count: number; average: number | null };

export type Stats = {
  total: number;
  rated: number;
  averageRating: number | null;
  averageHydration: number | null;
  months: MonthCount[];
  ratings: number[];
  types: TypeAverage[];
  top: Bread[];
};

const average = (values: number[]): number | null =>
  values.length ? Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10 : null;

const pastMonths = (now: Date, count: number): string[] =>
  Array.from({ length: count }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1);

    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

const visibleMonths = (breads: Bread[], now: Date, monthCount: number): string[] => {
  const months = pastMonths(now, monthCount);
  const earliest = breads.reduce((min, b) => (b.baked_on < min ? b.baked_on : min), '9999-99');
  const first = months.findIndex((month) => month >= earliest.slice(0, 7));

  return first === -1 ? months.slice(-1) : months.slice(first);
};

export const computeStats = (breads: Bread[], now: Date = new Date(), monthCount = 6): Stats => {
  const ratings = breads.flatMap((b) => (b.rating ? [b.rating] : []));
  const hydrations = breads.flatMap((b) => (b.hydration_pct ? [b.hydration_pct] : []));
  const byType = new Map<string, Bread[]>();

  for (const bread of breads) {
    if (!bread.bread_type) continue;
    byType.set(bread.bread_type, [...(byType.get(bread.bread_type) ?? []), bread]);
  }

  return {
    total: breads.length,
    rated: ratings.length,
    averageRating: average(ratings),
    averageHydration: average(hydrations),
    months: visibleMonths(breads, now, monthCount).map((month) => ({
      month,
      count: breads.filter((b) => b.baked_on.startsWith(month)).length,
    })),
    ratings: [1, 2, 3, 4, 5].map((star) => ratings.filter((r) => Math.round(r) === star).length),
    types: [...byType.entries()]
      .map(([type, items]) => ({
        type,
        count: items.length,
        average: average(items.flatMap((b) => (b.rating ? [b.rating] : []))),
      }))
      .sort((a, b) => b.count - a.count),
    top: breads
      .filter((b) => b.rating)
      .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.baked_on.localeCompare(a.baked_on))
      .slice(0, 3),
  };
};

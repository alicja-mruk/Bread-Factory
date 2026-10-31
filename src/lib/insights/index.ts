import type { Bread } from '@/lib/types';

export type InsightKey = 'hydration' | 'steam' | 'coldProof' | 'vessel';

export type Insight = {
  key: InsightKey;
  best: string;
  bestAverage: number;
  otherAverage: number;
  bestCount: number;
};

const MIN_SAMPLES = 2;

const average = (values: number[]): number =>
  Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;

const ratedOnly = (breads: Bread[]): (Bread & { rating: number })[] =>
  breads.filter((b): b is Bread & { rating: number } => b.rating !== null);

const hydrationBand = (pct: number): string => {
  const low = Math.floor(pct / 5) * 5;

  return `${low}-${low + 5}`;
};

const bestGroup = (
  breads: (Bread & { rating: number })[],
  keyOf: (bread: Bread) => string | null,
): { best: string; bestAverage: number; otherAverage: number; bestCount: number } | null => {
  const groups = new Map<string, number[]>();
  for (const bread of breads) {
    const key = keyOf(bread);
    if (key) groups.set(key, [...(groups.get(key) ?? []), bread.rating]);
  }

  const eligible = [...groups.entries()].filter(([, ratings]) => ratings.length >= MIN_SAMPLES);
  if (groups.size < 2 || eligible.length === 0) return null;

  const [best, ratings] = eligible.reduce((top, entry) =>
    average(entry[1]) > average(top[1]) ? entry : top,
  );
  const others = [...groups.entries()].filter(([key]) => key !== best).flatMap(([, r]) => r);
  if (others.length === 0) return null;

  return {
    best,
    bestAverage: average(ratings),
    otherAverage: average(others),
    bestCount: ratings.length,
  };
};

export const computeInsights = (breads: Bread[]): Insight[] => {
  const rated = ratedOnly(breads);
  const candidates: [InsightKey, (b: Bread) => string | null][] = [
    ['hydration', (b) => (b.hydration_pct ? hydrationBand(b.hydration_pct) : null)],
    ['steam', (b) => (b.steam ? 'yes' : 'no')],
    ['coldProof', (b) => (b.proof_cold ? 'yes' : 'no')],
    ['vessel', (b) => b.bake_vessel],
  ];

  return candidates
    .flatMap(([key, keyOf]) => {
      const group = bestGroup(rated, keyOf);

      return group && group.bestAverage > group.otherAverage ? [{ key, ...group }] : [];
    })
    .sort((a, b) => b.bestAverage - b.otherAverage - (a.bestAverage - a.otherAverage));
};

import dayjs from 'dayjs';

import type { Feeding } from '@/lib/types';

export const RATIOS = [
  { key: '1:1:1', flour: 1, water: 1 },
  { key: '1:2:2', flour: 2, water: 2 },
  { key: '1:5:5', flour: 5, water: 5 },
  { key: '1:10:10', flour: 10, water: 10 },
] as const;

export type Ratio = (typeof RATIOS)[number];

export const feedingAmounts = (starterG: number, ratio: Ratio) => ({
  starter_g: starterG,
  flour_g: Math.round(starterG * ratio.flour),
  water_g: Math.round(starterG * ratio.water),
});

export const lastFeeding = (feedings: Feeding[]): Feeding | null =>
  feedings.reduce<Feeding | null>(
    (latest, f) => (!latest || f.fed_at > latest.fed_at ? f : latest),
    null,
  );

export const hoursSince = (iso: string, now: number = Date.now()): number =>
  Math.max(0, dayjs(now).diff(iso, 'hour'));

export const hydrationOf = (feeding: Feeding): number | null =>
  feeding.flour_g && feeding.water_g ? Math.round((feeding.water_g / feeding.flour_g) * 100) : null;

export type StarterStatus = 'fresh' | 'due' | 'hungry' | 'unknown';

export const starterStatus = (feedings: Feeding[], now: number = Date.now()): StarterStatus => {
  const last = lastFeeding(feedings);
  if (!last) return 'unknown';
  const hours = hoursSince(last.fed_at, now);

  return hours < 12 ? 'fresh' : hours < 48 ? 'due' : 'hungry';
};

import {
  RATIOS,
  feedingAmounts,
  hoursSince,
  hydrationOf,
  lastFeeding,
  starterStatus,
} from '@/lib/starters';
import type { Feeding } from '@/lib/types';

const NOW = new Date('2026-10-30T12:00:00Z').getTime();

const feeding = (id: string, fed_at: string, patch: Partial<Feeding> = {}): Feeding => ({
  id,
  starter_id: 's',
  fed_at,
  starter_g: 20,
  flour_g: 40,
  water_g: 40,
  note: null,
  ...patch,
});

describe('feedingAmounts', () => {
  it.each([
    [20, '1:1:1', 20, 20],
    [20, '1:2:2', 40, 40],
    [10, '1:5:5', 50, 50],
  ])('%i g starter at %s', (starter, key, flour, water) => {
    const ratio = RATIOS.find((r) => r.key === key)!;

    expect(feedingAmounts(starter, ratio)).toEqual({
      starter_g: starter,
      flour_g: flour,
      water_g: water,
    });
  });
});

describe('lastFeeding', () => {
  it('returns the most recent feeding', () => {
    const feedings = [feeding('a', '2026-10-28T08:00:00Z'), feeding('b', '2026-10-29T08:00:00Z')];

    expect(lastFeeding(feedings)?.id).toBe('b');
  });

  it('is null without feedings', () => {
    expect(lastFeeding([])).toBeNull();
  });
});

describe('hoursSince', () => {
  it.each([
    ['2026-10-30T11:00:00Z', 1],
    ['2026-10-29T12:00:00Z', 24],
    ['2026-10-31T12:00:00Z', 0],
  ])('%s is %i h ago', (iso, hours) => {
    expect(hoursSince(iso, NOW)).toBe(hours);
  });
});

describe('hydrationOf', () => {
  it.each([
    [{ flour_g: 40, water_g: 40 }, 100],
    [{ flour_g: 50, water_g: 40 }, 80],
    [{ flour_g: null, water_g: 40 }, null],
  ])('%j gives %s', (patch, expected) => {
    expect(hydrationOf(feeding('a', '2026-10-30T00:00:00Z', patch))).toBe(expected);
  });
});

describe('starterStatus', () => {
  it.each([
    ['2026-10-30T06:00:00Z', 'fresh'],
    ['2026-10-29T12:00:00Z', 'due'],
    ['2026-10-20T12:00:00Z', 'hungry'],
  ])('fed at %s is %s', (fedAt, status) => {
    expect(starterStatus([feeding('a', fedAt)], NOW)).toBe(status);
  });

  it('is unknown with no feedings', () => {
    expect(starterStatus([], NOW)).toBe('unknown');
  });
});

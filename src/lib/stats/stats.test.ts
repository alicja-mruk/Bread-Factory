import { computeStats } from '@/lib/stats';
import { makeBread } from '@/test/fixtures';

const NOW = new Date(2026, 9, 30);

describe('computeStats', () => {
  it('returns empty values without breads', () => {
    const stats = computeStats([], NOW);

    expect(stats.total).toBe(0);
    expect(stats.averageRating).toBeNull();
    expect(stats.top).toEqual([]);
    expect(stats.months).toEqual([{ month: '2026-10', count: 0 }]);
  });

  it('averages ratings and hydration', () => {
    const stats = computeStats(
      [
        makeBread({ id: 'a', rating: 4, hydration_pct: 70 }),
        makeBread({ id: 'b', rating: 5, hydration_pct: 80 }),
        makeBread({ id: 'c', rating: null, hydration_pct: null }),
      ],
      NOW,
    );

    expect(stats.total).toBe(3);
    expect(stats.rated).toBe(2);
    expect(stats.averageRating).toBe(4.5);
    expect(stats.averageHydration).toBe(75);
    expect(stats.ratings).toEqual([0, 0, 0, 1, 1]);
  });

  it('counts bakes per month ending with the current one', () => {
    const stats = computeStats(
      [
        makeBread({ id: 'a', baked_on: '2026-10-02' }),
        makeBread({ id: 'b', baked_on: '2026-10-20' }),
        makeBread({ id: 'c', baked_on: '2026-08-11' }),
      ],
      NOW,
    );

    expect(stats.months.at(-1)).toEqual({ month: '2026-10', count: 2 });
    expect(stats.months.find((m) => m.month === '2026-08')?.count).toBe(1);
    expect(stats.months.map((m) => m.month)).toEqual(['2026-08', '2026-09', '2026-10']);
  });

  it('does not show months before the first bake', () => {
    const stats = computeStats([makeBread({ baked_on: '2026-10-05' })], NOW);

    expect(stats.months.map((m) => m.month)).toEqual(['2026-10']);
  });

  it('caps the range at six months', () => {
    const stats = computeStats([makeBread({ baked_on: '2025-01-05' })], NOW);

    expect(stats.months).toHaveLength(6);
  });

  it('groups by type sorted by count and ranks top rated', () => {
    const stats = computeStats(
      [
        makeBread({ id: 'a', bread_type: 'rye', rating: 3 }),
        makeBread({ id: 'b', bread_type: 'sourdough', rating: 5 }),
        makeBread({ id: 'c', bread_type: 'sourdough', rating: 4 }),
        makeBread({ id: 'd', bread_type: 'sourdough', rating: 2 }),
      ],
      NOW,
    );

    expect(stats.types[0]).toEqual({ type: 'sourdough', count: 3, average: 3.7 });
    expect(stats.top.map((b) => b.id)).toEqual(['b', 'c', 'a']);
  });
});

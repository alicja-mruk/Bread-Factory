import { computeInsights } from '@/lib/insights';
import { makeBread } from '@/test/fixtures';

const bread = (id: string, overrides = {}) => makeBread({ id, ...overrides });

describe('computeInsights', () => {
  it('finds the hydration band with the best ratings', () => {
    const insights = computeInsights([
      bread('a', { hydration_pct: 78, rating: 5 }),
      bread('b', { hydration_pct: 77, rating: 5 }),
      bread('c', { hydration_pct: 65, rating: 3 }),
      bread('d', { hydration_pct: 66, rating: 3 }),
    ]);
    const hydration = insights.find((i) => i.key === 'hydration');

    expect(hydration).toMatchObject({
      best: '75-80',
      bestAverage: 5,
      otherAverage: 3,
      bestCount: 2,
    });
  });

  it.each([
    ['steam', { steam: true }, { steam: false }],
    ['coldProof', { proof_cold: true }, { proof_cold: false }],
  ])('compares %s against no %s', (key, on, off) => {
    const insights = computeInsights([
      bread('a', { ...on, rating: 5 }),
      bread('b', { ...on, rating: 4 }),
      bread('c', { ...off, rating: 2 }),
      bread('d', { ...off, rating: 3 }),
    ]);

    expect(insights.find((i) => i.key === key)).toMatchObject({
      best: 'yes',
      bestAverage: 4.5,
      otherAverage: 2.5,
    });
  });

  it('ignores groups with fewer than two rated breads', () => {
    expect(
      computeInsights([
        bread('a', { steam: true, rating: 5 }),
        bread('b', { steam: false, rating: 1 }),
      ]),
    ).toEqual([]);
  });

  it('ignores breads without a rating', () => {
    expect(
      computeInsights([
        bread('a', { steam: true, rating: null }),
        bread('b', { steam: true, rating: null }),
        bread('c', { steam: false, rating: 3 }),
        bread('d', { steam: false, rating: 3 }),
      ]),
    ).toEqual([]);
  });

  it('reports nothing when the best group is not better', () => {
    expect(
      computeInsights([
        bread('a', { steam: true, rating: 3 }),
        bread('b', { steam: true, rating: 3 }),
        bread('c', { steam: false, rating: 3 }),
        bread('d', { steam: false, rating: 3 }),
      ]).find((i) => i.key === 'steam'),
    ).toBeUndefined();
  });

  it('returns nothing without breads', () => {
    expect(computeInsights([])).toEqual([]);
  });
});

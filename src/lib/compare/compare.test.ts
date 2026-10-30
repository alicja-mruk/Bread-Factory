import { compareBreads, ingredientDiff } from '@/lib/compare';
import { makeBread } from '@/test/fixtures';

describe('compareBreads', () => {
  it('marks only differing rows and drops rows empty on both sides', () => {
    const a = makeBread({ hydration_pct: 70, oven_temp_c: 240, folds: null });
    const b = makeBread({ hydration_pct: 75, oven_temp_c: 240, folds: null });
    const rows = compareBreads(a, b, 'pl-PL');
    const byKey = Object.fromEntries(rows.map((r) => [r.key, r]));

    expect(byKey.hydration).toMatchObject({ a: '70 %', b: '75 %', differs: true });
    expect(byKey.oven).toMatchObject({ a: '240 °C', b: '240 °C', differs: false });
    expect(byKey.folds).toBeUndefined();
  });

  it('keeps a row when only one side has a value', () => {
    const rows = compareBreads(
      makeBread({ proof_hours: 12 }),
      makeBread({ proof_hours: null }),
      'pl-PL',
    );

    expect(rows.find((r) => r.key === 'proof')).toMatchObject({
      a: '12 h',
      b: null,
      differs: true,
    });
  });
});

describe('ingredientDiff', () => {
  it('lists every ingredient with both amounts', () => {
    const a = makeBread({ ingredients: [{ name: 'Mąka', grams: 500 }] });
    const b = makeBread({
      ingredients: [
        { name: 'Mąka', grams: 600 },
        { name: 'Sól', grams: 10 },
      ],
    });

    expect(ingredientDiff(a, b)).toEqual([
      { name: 'Mąka', a: 500, b: 600 },
      { name: 'Sól', a: null, b: 10 },
    ]);
  });
});

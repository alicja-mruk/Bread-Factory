import { factorForTarget, roundGrams, scaleIngredients, totalGrams } from '@/lib/scale';
import type { Ingredient } from '@/lib/types';

const ingredients: Ingredient[] = [
  { name: 'Mąka', grams: 500, kind: 'flour' },
  { name: 'Woda', grams: 360, kind: 'water' },
  { name: 'Sól', grams: 10, kind: 'salt' },
  { name: 'Drożdże', grams: 3, kind: 'other' },
  { name: 'Bez wagi', grams: null },
];

describe('roundGrams', () => {
  it.each([
    [500.4, 500],
    [19.96, 20],
    [20.4, 20],
    [3.14159, 3.1],
    [0.04, 0],
    [7.25, 7.3],
  ])('rounds %f g to %f', (grams, expected) => {
    expect(roundGrams(grams)).toBe(expected);
  });
});

describe('totalGrams', () => {
  it('adds up the ingredients that have a weight', () => {
    expect(totalGrams(ingredients)).toBe(873);
  });

  it('is zero for an empty list', () => {
    expect(totalGrams([])).toBe(0);
  });
});

describe('factorForTarget', () => {
  it.each([
    ['the same weight', 873, 1],
    ['double the weight', 1746, 2],
    ['half the weight', 436.5, 0.5],
  ])('is %s: ×%d', (_label, target, expected) => {
    expect(factorForTarget(ingredients, target)).toBeCloseTo(expected, 5);
  });

  it.each([
    ['no target', 0],
    ['a negative target', -100],
  ])('is null for %s', (_label, target) => {
    expect(factorForTarget(ingredients, target)).toBeNull();
  });

  it('is null when no ingredient has a weight', () => {
    expect(factorForTarget([{ name: 'Mąka', grams: null }], 1000)).toBeNull();
  });
});

describe('scaleIngredients', () => {
  it('multiplies every weight and rounds sensibly', () => {
    const scaled = scaleIngredients(ingredients, 2);
    expect(scaled.map((i) => i.grams)).toEqual([1000, 720, 20, 6, null]);
  });

  it('keeps small amounts to one decimal', () => {
    expect(scaleIngredients(ingredients, 0.5).map((i) => i.grams)).toEqual([
      250,
      180,
      5,
      1.5,
      null,
    ]);
  });

  it('keeps the baker percentages, whatever the factor', () => {
    const [flour, water] = scaleIngredients(ingredients, 3.3);
    expect(water.grams! / flour.grams!).toBeCloseTo(360 / 500, 2);
  });

  it('leaves names, kinds and calorie values alone', () => {
    const [scaled] = scaleIngredients(
      [{ name: 'Miód', grams: 50, kind: 'other', kcal_per_100g: 300 }],
      2,
    );
    expect(scaled).toEqual({ name: 'Miód', grams: 100, kind: 'other', kcal_per_100g: 300 });
  });

  it('does not change the original list', () => {
    scaleIngredients(ingredients, 5);
    expect(ingredients[0].grams).toBe(500);
  });
});

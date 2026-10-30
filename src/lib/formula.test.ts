import { analyzeFormula, bakeLossPct, inferKind } from '@/lib/formula';
import type { Ingredient } from '@/lib/types';

const ingredients: Ingredient[] = [
  { name: 'Mąka pszenna', grams: 800, kind: 'flour' },
  { name: 'Mąka żytnia', grams: 200, kind: 'flour' },
  { name: 'Woda', grams: 700, kind: 'water' },
  { name: 'Sól', grams: 20, kind: 'salt' },
  { name: 'Miód', grams: 30, kind: 'other' },
];

describe('analyzeFormula', () => {
  it('sums flour, water and salt by kind', () => {
    const f = analyzeFormula(ingredients);
    expect(f.flour).toBe(1000);
    expect(f.water).toBe(700);
    expect(f.salt).toBe(20);
  });

  it('calculates hydration and salt as a percentage of flour', () => {
    const f = analyzeFormula(ingredients);
    expect(f.hydration).toBe(70);
    expect(f.saltPct).toBe(2);
  });

  it("gives baker's percentages with flour as the base", () => {
    const f = analyzeFormula(ingredients);
    expect(f.pct(1000)).toBe(100);
    expect(f.pct(700)).toBe(70);
    expect(f.pct(30)).toBe(3);
  });

  it('rounds to one decimal place', () => {
    const f = analyzeFormula([
      { name: 'Mąka', grams: 750, kind: 'flour' },
      { name: 'Woda', grams: 500, kind: 'water' },
    ]);
    expect(f.hydration).toBe(66.7);
  });

  it('returns nulls when there is no flour', () => {
    const f = analyzeFormula([{ name: 'Woda', grams: 300, kind: 'water' }]);
    expect(f.hydration).toBeNull();
    expect(f.saltPct).toBeNull();
    expect(f.pct(300)).toBeNull();
  });

  it('returns null hydration when there is no water', () => {
    const f = analyzeFormula([{ name: 'Mąka', grams: 500, kind: 'flour' }]);
    expect(f.hydration).toBeNull();
  });

  it('ignores ingredients without grams and old ingredients without a kind', () => {
    const f = analyzeFormula([
      { name: 'Mąka', grams: 500, kind: 'flour' },
      { name: 'Woda', grams: null, kind: 'water' },
      { name: 'Stary składnik', grams: 100 },
    ]);
    expect(f.water).toBe(0);
    expect(f.pct(null)).toBeNull();
    expect(f.flour).toBe(500);
  });
});

describe('bakeLossPct', () => {
  it.each([
    [1000, 880, 12],
    [500, 450, 10],
  ])('is the share of weight lost while baking (%i g to %i g)', (dough, loaf, expected) => {
    expect(bakeLossPct(dough, loaf)).toBe(expected);
  });

  it.each([
    ['the dough weight is missing', null, 450],
    ['the loaf weight is missing', 500, null],
    ['the loaf weighs as much as the dough', 500, 500],
    ['the loaf is heavier than the dough', 500, 520],
  ])('is null when %s', (_label, dough, loaf) => {
    expect(bakeLossPct(dough, loaf)).toBeNull();
  });
});

describe('inferKind', () => {
  it.each([
    ['Mąka', 'flour'],
    ['Mąka żytnia razowa', 'flour'],
    ['Pszenna typ 650', 'flour'],
    ['Whole wheat flour', 'flour'],
    ['Woda', 'water'],
    ['Water', 'water'],
    ['Sól', 'salt'],
    ['Salt', 'salt'],
    ['Zakwas', 'starter'],
    ['Zakwas żytni', 'starter'],
    ['Poolish', 'starter'],
    ['Sourdough starter', 'starter'],
  ])('recognises "%s" as %s', (name, kind) => {
    expect(inferKind(name)).toBe(kind);
  });

  it.each(['Miód', 'Oliwa', 'Ziarna', '   ', ''])('does not guess for "%s"', (name) => {
    expect(inferKind(name)).toBeNull();
  });

  it('treats a starter named after flour as a starter, not flour', () => {
    expect(inferKind('Mąka żytnia na zakwasie')).toBe('starter');
  });
});

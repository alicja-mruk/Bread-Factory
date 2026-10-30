import { analyzeNutrition, ingredientKcalPer100g, kcalPer100g } from '@/lib/nutrition';
import type { Ingredient } from '@/lib/types';

describe('kcalPer100g', () => {
  it.each([
    ['Mąka pszenna typ 650', 364],
    ['Pszenna typ 550', 364],
    ['Mąka żytnia razowa', 335],
    ['Mąka razowa', 340],
    ['Mąka orkiszowa', 338],
    ['Whole wheat flour', 340],
    ['Rye flour', 335],
    ['Płatki owsiane', 379],
    ['Woda', 0],
    ['Water', 0],
    ['Sól', 0],
    ['Drożdże świeże', 105],
    ['Drożdże suche', 325],
    ['Zakwas pszenny', 180],
    ['Zakwas żytni', 180],
    ['Poolish', 180],
    ['Biga', 240],
    ['Oliwa z oliwek', 884],
    ['Masło', 717],
    ['Mleko', 61],
    ['Jajka', 143],
    ['Żółtko', 322],
    ['Miód', 304],
    ['Ziarna słonecznika', 584],
    ['Mieszanka ziaren', 560],
    ['Rozmaryn', 131],
  ])('knows "%s" (%i kcal / 100 g)', (name, kcal) => {
    expect(kcalPer100g(name)).toBe(kcal);
  });

  it.each(['Pomidorki suszone w ziołach', 'Aronia', '   ', ''])('does not know "%s"', (name) => {
    expect(kcalPer100g(name)).toBeNull();
  });
});

describe('ingredientKcalPer100g', () => {
  it('prefers the value typed for the ingredient', () => {
    expect(ingredientKcalPer100g({ name: 'Mąka', grams: 100, kcal_per_100g: 350 })).toBe(350);
  });

  it('lets a typed 0 win over the table', () => {
    expect(ingredientKcalPer100g({ name: 'Mąka', grams: 100, kcal_per_100g: 0 })).toBe(0);
  });

  it('falls back to the table when nothing was typed', () => {
    expect(ingredientKcalPer100g({ name: 'Mąka', grams: 100, kcal_per_100g: null })).toBe(364);
    expect(ingredientKcalPer100g({ name: 'Mąka', grams: 100 })).toBe(364);
  });
});

describe('analyzeNutrition', () => {
  const ingredients: Ingredient[] = [
    { name: 'Mąka pszenna', grams: 1000, kind: 'flour' },
    { name: 'Woda', grams: 700, kind: 'water' },
    { name: 'Sól', grams: 20, kind: 'salt' },
  ];

  it('adds up the calories of every ingredient', () => {
    expect(analyzeNutrition(ingredients, null, null)?.totalKcal).toBe(3640);
  });

  it('divides by the loaf weight when it is known', () => {
    const result = analyzeNutrition(ingredients, 1500, null);
    expect(result?.baseWeightG).toBe(1500);
    expect(result?.per100g).toBe(243);
  });

  it('uses the dough weight when there is no loaf weight', () => {
    const result = analyzeNutrition(ingredients, null, 1700);
    expect(result?.baseWeightG).toBe(1700);
    expect(result?.per100g).toBe(212);
  });

  it('scales a recipe that is bigger than the loaf down to the loaf', () => {
    const result = analyzeNutrition(ingredients, 910, 860);
    expect(result?.totalKcal).toBe(1820);
    expect(result?.per100g).toBe(200);
    expect(result?.lines[0].kcal).toBe(1820);
  });

  it('keeps the same calories per 100 g whatever size the recipe is written for', () => {
    const doubled = ingredients.map((i) => ({ ...i, grams: (i.grams ?? 0) * 2 }));
    expect(analyzeNutrition(doubled, 880, 860)?.per100g).toBe(
      analyzeNutrition(ingredients, 880, 860)?.per100g,
    );
  });

  it('uses the sum of the ingredients when there is no weight at all', () => {
    const result = analyzeNutrition(ingredients, null, null);
    expect(result?.baseWeightG).toBe(1720);
    expect(result?.per100g).toBe(212);
  });

  it('works out a 50 g slice', () => {
    const result = analyzeNutrition(ingredients, 1000, null);
    expect(result?.per100g).toBe(364);
    expect(result?.perSlice).toBe(182);
  });

  it('keeps the calories when baking removes water: a lighter loaf is denser', () => {
    const dough = analyzeNutrition(ingredients, null, 1720);
    const baked = analyzeNutrition(ingredients, 1500, 1720);
    expect(baked?.totalKcal).toBe(dough?.totalKcal);
    expect(baked!.per100g).toBeGreaterThan(dough!.per100g);
  });

  it('lists the ingredients without calorie data and leaves them out of the total', () => {
    const result = analyzeNutrition(
      [...ingredients, { name: 'Pomidorki suszone w ziołach', grams: 60, kind: 'other' }],
      null,
      null,
    );
    expect(result?.unknown).toEqual(['Pomidorki suszone w ziołach']);
    expect(result?.totalKcal).toBe(3640);
  });

  it('uses a typed value for an ingredient that is not in the table', () => {
    const result = analyzeNutrition(
      [{ name: 'Pomidorki suszone', grams: 100, kcal_per_100g: 258 }],
      null,
      null,
    );
    expect(result?.totalKcal).toBe(258);
    expect(result?.unknown).toEqual([]);
  });

  it('gives one line per ingredient with calories', () => {
    const result = analyzeNutrition(ingredients, null, null);
    expect(result?.lines.map((line) => [line.name, line.kcal])).toEqual([
      ['Mąka pszenna', 3640],
      ['Woda', 0],
      ['Sól', 0],
    ]);
  });

  it.each([
    ['no ingredients', []],
    [
      'only water and salt',
      [
        { name: 'Woda', grams: 300 },
        { name: 'Sól', grams: 5 },
      ],
    ],
    ['ingredients without grams', [{ name: 'Mąka', grams: null }]],
    ['only unknown ingredients', [{ name: 'Aronia', grams: 100 }]],
  ] as const)('returns nothing for %s', (_label, list) => {
    expect(analyzeNutrition([...list], null, null)).toBeNull();
  });
});

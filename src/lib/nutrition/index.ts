import type { Ingredient } from '@/lib/types';

export const SLICE_GRAMS = 50;

type Entry = { pattern: RegExp; kcal: number };

const TABLE: Entry[] = [
  { pattern: /drożdże suche|suche drożdże|dry yeast|instant yeast/, kcal: 325 },
  { pattern: /drożdż|yeast/, kcal: 105 },
  { pattern: /biga/, kcal: 240 },
  { pattern: /zakwas|zaczyn|poolish|levain|starter|sourdough/, kcal: 180 },
  { pattern: /żytn|rye/, kcal: 335 },
  { pattern: /razow|wholemeal|whole.?wheat|graham/, kcal: 340 },
  { pattern: /orkisz|spelt/, kcal: 338 },
  { pattern: /gryczan|buckwheat/, kcal: 343 },
  { pattern: /kukurydzian|cornmeal|polenta/, kcal: 361 },
  { pattern: /płatki owsiane|owsian|\boats?\b|oatmeal/, kcal: 379 },
  { pattern: /mąk|flour|typ \d|pszenn|wheat|\b00\b/, kcal: 364 },
  { pattern: /wod[aya]|water/, kcal: 0 },
  { pattern: /sól|salt/, kcal: 0 },
  { pattern: /oliw|olive/, kcal: 884 },
  { pattern: /olej|\boil\b/, kcal: 884 },
  { pattern: /masł|butter/, kcal: 717 },
  { pattern: /smalec|lard/, kcal: 902 },
  { pattern: /śmietan|cream/, kcal: 190 },
  { pattern: /mleko|milk/, kcal: 61 },
  { pattern: /jogurt|yogh?urt/, kcal: 61 },
  { pattern: /kefir/, kcal: 51 },
  { pattern: /serwatk|whey/, kcal: 27 },
  { pattern: /twar[oó]g|quark/, kcal: 98 },
  { pattern: /parmezan|\bser\b|cheese/, kcal: 350 },
  { pattern: /żółtk|yolk/, kcal: 322 },
  { pattern: /jaj|\beggs?\b/, kcal: 143 },
  { pattern: /miód|honey/, kcal: 304 },
  { pattern: /cukier|sugar/, kcal: 387 },
  { pattern: /syrop|syrup|melas|molasses/, kcal: 300 },
  { pattern: /słód|malt/, kcal: 360 },
  { pattern: /słonecznik|sunflower/, kcal: 584 },
  { pattern: /sezam|sesame/, kcal: 573 },
  { pattern: /siemi[ęe] lnian|linseed|flax|\blen\b/, kcal: 534 },
  { pattern: /dyni|pumpkin/, kcal: 559 },
  { pattern: /\bmak\b|poppy/, kcal: 525 },
  { pattern: /orzech|walnut/, kcal: 654 },
  { pattern: /migdał|almond/, kcal: 579 },
  { pattern: /chia/, kcal: 486 },
  { pattern: /ziar|nasion|\bseeds?\b/, kcal: 560 },
  { pattern: /rodzynk|raisin/, kcal: 299 },
  { pattern: /żurawin|cranberr/, kcal: 308 },
  { pattern: /śliwk|prune/, kcal: 240 },
  { pattern: /rozmaryn|rosemary/, kcal: 131 },
  { pattern: /kminek|caraway/, kcal: 333 },
  { pattern: /tymianek|thyme/, kcal: 101 },
  { pattern: /bazyli|basil/, kcal: 23 },
  { pattern: /czosnek|garlic/, kcal: 149 },
  { pattern: /cebul|onion/, kcal: 40 },
  { pattern: /czekolad|chocolate/, kcal: 546 },
  { pattern: /kakao|cocoa/, kcal: 228 },
  { pattern: /cynamon|cinnamon/, kcal: 247 },
];

export const kcalPer100g = (name: string): number | null => {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return null;

  return TABLE.find((entry) => entry.pattern.test(normalized))?.kcal ?? null;
};

export const ingredientKcalPer100g = (ingredient: Ingredient): number | null =>
  ingredient.kcal_per_100g ?? kcalPer100g(ingredient.name);

export type NutritionLine = { name: string; grams: number; kcal: number };

export type Nutrition = {
  totalKcal: number;
  per100g: number;
  perSlice: number;
  baseWeightG: number;
  lines: NutritionLine[];
  unknown: string[];
};

export const analyzeNutrition = (
  ingredients: Ingredient[],
  loafWeightG: number | null,
  doughWeightG: number | null,
): Nutrition | null => {
  const withGrams = ingredients.filter(
    (i): i is Ingredient & { grams: number } => !!i.grams && i.grams > 0,
  );
  const lines: NutritionLine[] = [];
  const unknown: string[] = [];

  for (const ingredient of withGrams) {
    const per100 = ingredientKcalPer100g(ingredient);
    if (per100 === null) unknown.push(ingredient.name);
    else
      lines.push({
        name: ingredient.name,
        grams: ingredient.grams,
        kcal: (ingredient.grams * per100) / 100,
      });
  }

  const batchKcal = lines.reduce((sum, line) => sum + line.kcal, 0);
  if (lines.length === 0 || batchKcal <= 0) return null;

  const batchWeightG = withGrams.reduce((sum, i) => sum + i.grams, 0);
  const scale = doughWeightG && batchWeightG > 0 ? doughWeightG / batchWeightG : 1;
  const totalKcal = batchKcal * scale;
  const baseWeightG = loafWeightG || doughWeightG || batchWeightG;
  const per100g = (totalKcal / baseWeightG) * 100;

  return {
    totalKcal: Math.round(totalKcal),
    per100g: Math.round(per100g),
    perSlice: Math.round((per100g * SLICE_GRAMS) / 100),
    baseWeightG,
    lines: lines.map((line) => ({ ...line, kcal: Math.round(line.kcal * scale) })),
    unknown,
  };
};

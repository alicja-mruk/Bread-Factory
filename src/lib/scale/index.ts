import type { Ingredient } from '@/lib/types';

export const roundGrams = (grams: number): number =>
  grams >= 20 ? Math.round(grams) : Math.round(grams * 10) / 10;

export const totalGrams = (ingredients: Ingredient[]): number =>
  ingredients.reduce((sum, i) => sum + (i.grams ?? 0), 0);

export const factorForTarget = (ingredients: Ingredient[], targetG: number): number | null => {
  const total = totalGrams(ingredients);

  return total > 0 && targetG > 0 ? targetG / total : null;
};

export const scaleIngredients = (ingredients: Ingredient[], factor: number): Ingredient[] =>
  ingredients.map((i) => (i.grams ? { ...i, grams: roundGrams(i.grams * factor) } : i));

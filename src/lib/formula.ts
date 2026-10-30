import type { Ingredient, IngredientKind } from '@/lib/types';

export type Formula = {
  flour: number;
  water: number;
  salt: number;
  /** Water as % of flour, or null when either is missing. */
  hydration: number | null;
  /** Salt as % of flour, or null. */
  saltPct: number | null;
  /** Baker's percentage of a weight: grams relative to total flour (flour = 100%). */
  pct: (grams: number | null) => number | null;
};

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Baker's percentages: every ingredient relative to the total flour weight. */
export const analyzeFormula = (ingredients: Ingredient[]): Formula => {
  const sum = (kind: Ingredient['kind']) =>
    ingredients.filter((i) => i.kind === kind).reduce((total, i) => total + (i.grams ?? 0), 0);
  const flour = sum('flour');
  const water = sum('water');
  const salt = sum('salt');
  const pct = (grams: number | null) => (grams && flour > 0 ? round1((grams / flour) * 100) : null);
  return {
    flour,
    water,
    salt,
    hydration: flour > 0 && water > 0 ? round1((water / flour) * 100) : null,
    saltPct: flour > 0 && salt > 0 ? round1((salt / flour) * 100) : null,
    pct,
  };
};

/** Moisture lost while baking: (dough weight - loaf weight) / dough weight. */
export const bakeLossPct = (doughG: number | null, loafG: number | null): number | null => {
  if (!doughG || !loafG || doughG <= loafG) return null;
  return round1(((doughG - loafG) / doughG) * 100);
};

/** Guesses how an ingredient counts in the formula from its name (Polish or English), or null if unknown. */
export const inferKind = (name: string): IngredientKind | null => {
  const n = name.trim().toLowerCase();
  if (!n) return null;
  if (/zakwas|zaczyn|poolish|biga|levain|starter|sourdough/.test(n)) return 'starter';
  if (/\bm[aą]k|flour|\btyp\s*\d|pszenn|żytni|razow|orkisz|graham|owsian|kukurydzian|gryczan|wheat|rye\b|spelt/.test(n)) return 'flour';
  if (/\bwod|water/.test(n)) return 'water';
  if (/\bs[oó]l\b|salt/.test(n)) return 'salt';
  return null;
};

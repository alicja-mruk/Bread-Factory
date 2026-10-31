import { roundGrams } from '@/lib/scale';
import type { Ingredient } from '@/lib/types';

export type ShoppingEntry = { ingredients: Ingredient[]; batches: number };
export type ShoppingItem = { name: string; grams: number };

const keyOf = (name: string): string => name.trim().toLocaleLowerCase();

export const buildShoppingList = (entries: ShoppingEntry[]): ShoppingItem[] => {
  const totals = new Map<string, ShoppingItem>();

  for (const { ingredients, batches } of entries) {
    for (const { name, grams } of ingredients) {
      if (!grams || !name.trim()) continue;
      const key = keyOf(name);
      const existing = totals.get(key);
      totals.set(key, {
        name: existing?.name ?? name.trim(),
        grams: (existing?.grams ?? 0) + grams * batches,
      });
    }
  }

  return [...totals.values()]
    .map((item) => ({ ...item, grams: roundGrams(item.grams) }))
    .sort((a, b) => b.grams - a.grams);
};

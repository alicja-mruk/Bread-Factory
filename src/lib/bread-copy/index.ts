import type { Bread, BreadInput, Ingredient } from '@/lib/types';
import { todayIso } from '@/lib/format';

type CopyOptions = { ingredients?: Ingredient[]; doughWeightG?: number | null };

export const copyBreadInput = (
  bread: Bread,
  { ingredients, doughWeightG }: CopyOptions = {},
): BreadInput => {
  const { id, user_id, created_at, photos, ...fields } = bread;
  void id;
  void user_id;
  void created_at;
  void photos;

  return {
    ...fields,
    baked_on: todayIso(),
    ingredients: ingredients ?? bread.ingredients,
    dough_weight_g: doughWeightG === undefined ? bread.dough_weight_g : doughWeightG,
    weight_g: null,
    internal_temp_c: null,
    rating: null,
    crumb_rating: null,
    crust_rating: null,
    flavor_rating: null,
    spring_rating: null,
    aroma_rating: null,
    notes: null,
  };
};

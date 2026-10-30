import { todayIso } from '@/lib/format';
import type { Bread, BreadInput, Ingredient } from '@/lib/types';

type CopyOptions = { ingredients?: Ingredient[]; doughWeightG?: number | null };

export const copyBreadInput = (
  bread: Bread,
  { ingredients, doughWeightG }: CopyOptions = {},
): BreadInput => {
  const { id, user_id, created_at, photos, author, ...fields } = bread;
  void user_id;
  void created_at;
  void photos;
  void author;

  return {
    ...fields,
    parent_id: id,
    favorite: false,
    shared: false,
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

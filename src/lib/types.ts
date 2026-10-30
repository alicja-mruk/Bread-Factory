export type IngredientKind = 'flour' | 'water' | 'salt' | 'starter' | 'other';

export type Ingredient = {
  name: string;
  grams: number | null;
  kind?: IngredientKind;
  kcal_per_100g?: number | null;
};

export const BREAD_TYPES = [
  'sourdough',
  'yeasted',
  'rye',
  'wholegrain',
  'enriched',
  'flatbread',
] as const;
export const BAKE_VESSELS = ['dutch_oven', 'roman_pot', 'stone', 'steel', 'tin', 'tray'] as const;

export const PHOTO_KINDS = ['dough', 'loaf', 'crumb', 'crust', 'other'] as const;
export type PhotoKind = (typeof PHOTO_KINDS)[number];

export type Photo = {
  id: string;
  bread_id: string;
  path: string;
  position: number;
  kind: PhotoKind | null;
  url: string;
};

export type Bread = {
  id: string;
  user_id: string;
  parent_id: string | null;
  title: string;
  baked_on: string;
  flour: string | null;
  weight_g: number | null;
  hydration_pct: number | null;
  bread_type: string | null;
  starter: string | null;
  preferment_pct: number | null;
  dough_temp_c: number | null;
  autolyse_min: number | null;
  bulk_hours: number | null;
  bulk_temp_c: number | null;
  folds: number | null;
  proof_hours: number | null;
  proof_cold: boolean;
  steam: boolean;
  bake_vessel: string | null;
  internal_temp_c: number | null;
  dough_weight_g: number | null;
  ingredients: Ingredient[];
  process: string | null;
  oven_temp_c: number | null;
  bake_minutes: number | null;
  notes: string | null;
  rating: number | null;
  crumb_rating: number | null;
  crust_rating: number | null;
  flavor_rating: number | null;
  spring_rating: number | null;
  aroma_rating: number | null;
  favorite: boolean;
  tags: string[];
  shared: boolean;
  created_at: string;
  photos: Photo[];
  author?: string | null;
};

export type BreadInput = Omit<
  Bread,
  'id' | 'user_id' | 'created_at' | 'photos' | 'author' | 'parent_id' | 'favorite'
> &
  Partial<Pick<Bread, 'parent_id' | 'favorite'>>;

export type Starter = {
  id: string;
  user_id: string;
  name: string;
  flour: string | null;
  hydration_pct: number | null;
  note: string | null;
  archived: boolean;
  created_at: string;
  feedings: Feeding[];
};

export type Feeding = {
  id: string;
  starter_id: string;
  fed_at: string;
  starter_g: number | null;
  flour_g: number | null;
  water_g: number | null;
  note: string | null;
};

export type StarterInput = Pick<Starter, 'name' | 'flour' | 'hydration_pct' | 'note'>;
export type FeedingInput = Pick<Feeding, 'starter_g' | 'flour_g' | 'water_g' | 'note'>;

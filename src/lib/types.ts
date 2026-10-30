export type IngredientKind = 'flour' | 'water' | 'salt' | 'starter' | 'other';

export type Ingredient = { name: string; grams: number | null; kind?: IngredientKind };

export const BREAD_TYPES = ['sourdough', 'yeasted', 'rye', 'wholegrain', 'enriched', 'flatbread'] as const;
export const BAKE_VESSELS = ['dutch_oven', 'roman_pot', 'stone', 'steel', 'tin', 'tray'] as const;

export type Photo = {
  id: string;
  bread_id: string;
  path: string;
  position: number;
  /** Short-lived signed URL, filled in by the data layer. */
  url: string;
};

export type Bread = {
  id: string;
  user_id: string;
  title: string;
  baked_on: string; // YYYY-MM-DD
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
  created_at: string;
  photos: Photo[];
};

export type BreadInput = Omit<Bread, 'id' | 'user_id' | 'created_at' | 'photos'>;

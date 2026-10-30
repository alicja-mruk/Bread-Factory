export type Ingredient = { name: string; grams: number | null };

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
  starter: string | null;
  ingredients: Ingredient[];
  process: string | null;
  oven_temp_c: number | null;
  bake_minutes: number | null;
  notes: string | null;
  rating: number | null;
  crumb_rating: number | null;
  crust_rating: number | null;
  flavor_rating: number | null;
  created_at: string;
  photos: Photo[];
};

export type BreadInput = Omit<Bread, 'id' | 'user_id' | 'created_at' | 'photos'>;

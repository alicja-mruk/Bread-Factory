import { parseNumber, todayIso } from '@/lib/format';
import { inferKind } from '@/lib/formula';
import type { Bread, BreadInput, Ingredient, IngredientKind } from '@/lib/types';

export type IngredientRow = {
  name: string;
  grams: string;
  /** How the row counts in the baker's percentages; set by the quick-add button or guessed from the name. */
  kind: IngredientKind;
};

/** Every number is kept as typed text until the form is saved. */
export type Form = {
  title: string;
  bakedOn: string;
  breadType: string | null;
  flour: string;
  hydration: string;
  starter: string;
  preferment: string;
  doughTemp: string;
  autolyse: string;
  bulkHours: string;
  bulkTemp: string;
  folds: string;
  proofHours: string;
  proofCold: boolean;
  process: string;
  oven: string;
  bakeMinutes: string;
  vessel: string | null;
  steam: boolean;
  internalTemp: string;
  doughWeight: string;
  weight: string;
  notes: string;
  rating: number | null;
  crumb: number | null;
  crust: number | null;
  spring: number | null;
  aroma: number | null;
  flavor: number | null;
};

export type SetField = <K extends keyof Form>(key: K, value: Form[K]) => void;

const text = (n: number | null) => (n === null || n === undefined ? '' : String(n));

/** A function (not a constant) so the bake date is today's date at the time the form opens. */
export const createEmptyForm = (): Form => ({
  title: '',
  bakedOn: todayIso(),
  breadType: null,
  flour: '',
  hydration: '',
  starter: '',
  preferment: '',
  doughTemp: '',
  autolyse: '',
  bulkHours: '',
  bulkTemp: '',
  folds: '',
  proofHours: '',
  proofCold: false,
  process: '',
  oven: '',
  bakeMinutes: '',
  vessel: null,
  steam: false,
  internalTemp: '',
  doughWeight: '',
  weight: '',
  notes: '',
  rating: null,
  crumb: null,
  crust: null,
  spring: null,
  aroma: null,
  flavor: null,
});

/** Fills the form (and the ingredient rows) from a saved bread. */
export const breadToForm = (b: Bread): { form: Form; ingredients: IngredientRow[] } => ({
  form: {
    title: b.title,
    bakedOn: b.baked_on,
    breadType: b.bread_type,
    flour: b.flour ?? '',
    hydration: text(b.hydration_pct),
    starter: b.starter ?? '',
    preferment: text(b.preferment_pct),
    doughTemp: text(b.dough_temp_c),
    autolyse: text(b.autolyse_min),
    bulkHours: text(b.bulk_hours),
    bulkTemp: text(b.bulk_temp_c),
    folds: text(b.folds),
    proofHours: text(b.proof_hours),
    proofCold: b.proof_cold,
    process: b.process ?? '',
    oven: text(b.oven_temp_c),
    bakeMinutes: text(b.bake_minutes),
    vessel: b.bake_vessel,
    steam: b.steam,
    internalTemp: text(b.internal_temp_c),
    doughWeight: text(b.dough_weight_g),
    weight: text(b.weight_g),
    notes: b.notes ?? '',
    rating: b.rating,
    crumb: b.crumb_rating,
    crust: b.crust_rating,
    spring: b.spring_rating,
    aroma: b.aroma_rating,
    flavor: b.flavor_rating,
  },
  ingredients: b.ingredients.map((i) => ({
    name: i.name,
    grams: text(i.grams),
    // Breads saved before types existed: guess from the name.
    kind: i.kind ?? inferKind(i.name) ?? 'other',
  })),
});

/** Rows as they are saved: unnamed rows are dropped, names trimmed, grams parsed. */
export const ingredientRowsToIngredients = (rows: IngredientRow[]): Ingredient[] =>
  rows.filter((i) => i.name.trim()).map((i) => ({ name: i.name.trim(), grams: parseNumber(i.grams), kind: i.kind }));

/** Rows as the formula calculator sees them (everything the user has typed so far). */
export const ingredientRowsToFormula = (rows: IngredientRow[]): Ingredient[] =>
  rows.map((i) => ({ name: i.name, grams: parseNumber(i.grams), kind: i.kind }));

/** Builds what is stored. A typed hydration wins over the one calculated from the ingredient list. */
export const formToInput = (form: Form, ingredients: IngredientRow[], computedHydration: number | null): BreadInput => ({
  title: form.title.trim(),
  baked_on: form.bakedOn,
  bread_type: form.breadType,
  flour: form.flour.trim() || null,
  weight_g: parseNumber(form.weight),
  dough_weight_g: parseNumber(form.doughWeight),
  hydration_pct: parseNumber(form.hydration) ?? computedHydration,
  starter: form.starter.trim() || null,
  preferment_pct: parseNumber(form.preferment),
  ingredients: ingredientRowsToIngredients(ingredients),
  process: form.process.trim() || null,
  dough_temp_c: parseNumber(form.doughTemp),
  autolyse_min: parseNumber(form.autolyse),
  bulk_hours: parseNumber(form.bulkHours),
  bulk_temp_c: parseNumber(form.bulkTemp),
  folds: parseNumber(form.folds),
  proof_hours: parseNumber(form.proofHours),
  proof_cold: form.proofCold,
  oven_temp_c: parseNumber(form.oven),
  bake_minutes: parseNumber(form.bakeMinutes),
  bake_vessel: form.vessel,
  steam: form.steam,
  internal_temp_c: parseNumber(form.internalTemp),
  notes: form.notes.trim() || null,
  rating: form.rating,
  crumb_rating: form.crumb,
  crust_rating: form.crust,
  flavor_rating: form.flavor,
  spring_rating: form.spring,
  aroma_rating: form.aroma,
});

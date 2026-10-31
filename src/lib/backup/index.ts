import type { Bread, BreadInput, Ingredient } from '@/lib/types';

const VERSION = 1;

type Backup = { app: 'chlebek'; version: number; breads: BreadInput[] };

const EMPTY: BreadInput = {
  title: '',
  baked_on: '',
  flour: null,
  weight_g: null,
  hydration_pct: null,
  bread_type: null,
  starter: null,
  preferment_pct: null,
  dough_temp_c: null,
  autolyse_min: null,
  bulk_hours: null,
  bulk_temp_c: null,
  folds: null,
  proof_hours: null,
  proof_cold: false,
  steam: false,
  bake_vessel: null,
  internal_temp_c: null,
  dough_weight_g: null,
  ingredients: [],
  process: null,
  oven_temp_c: null,
  bake_minutes: null,
  notes: null,
  rating: null,
  crumb_rating: null,
  crust_rating: null,
  flavor_rating: null,
  spring_rating: null,
  aroma_rating: null,
  tags: [],
  shared: false,
};

const STRING_FIELDS = [
  'title',
  'baked_on',
  'flour',
  'bread_type',
  'starter',
  'bake_vessel',
  'process',
  'notes',
];
const BOOLEAN_FIELDS = ['proof_cold', 'steam'];
const SKIPPED_FIELDS = ['ingredients', 'tags', 'shared'];

const kindOf = (field: string): string =>
  STRING_FIELDS.includes(field) ? 'string' : BOOLEAN_FIELDS.includes(field) ? 'boolean' : 'number';

const FIELDS = Object.keys(EMPTY) as (keyof BreadInput)[];
const KIND = Object.fromEntries(
  FIELDS.filter((f) => !SKIPPED_FIELDS.includes(f)).map((f) => [f, kindOf(f)]),
);

export const breadsToJson = (breads: Bread[]): string => {
  const backup: Backup = {
    app: 'chlebek',
    version: VERSION,
    breads: breads.map(
      (bread) => Object.fromEntries(FIELDS.map((f) => [f, bread[f]])) as BreadInput,
    ),
  };

  return JSON.stringify(backup, null, 2);
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const toIngredients = (value: unknown): Ingredient[] =>
  Array.isArray(value)
    ? value.filter(isRecord).flatMap((item) =>
        typeof item.name === 'string'
          ? [
              {
                ...item,
                name: item.name,
                grams: typeof item.grams === 'number' ? item.grams : null,
              } as Ingredient,
            ]
          : [],
      )
    : [];

const toBread = (raw: unknown): BreadInput | null => {
  if (!isRecord(raw) || typeof raw.title !== 'string' || !raw.title.trim()) return null;
  if (typeof raw.baked_on !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(raw.baked_on)) return null;

  const merged: Record<string, unknown> = { ...EMPTY };
  for (const field of FIELDS) {
    const value = raw[field];
    if (value !== null && value !== undefined && typeof value === KIND[field])
      merged[field] = value;
  }

  return {
    ...(merged as BreadInput),
    title: raw.title.trim(),
    baked_on: raw.baked_on.slice(0, 10),
    ingredients: toIngredients(raw.ingredients),
    tags: Array.isArray(raw.tags) ? raw.tags.filter((tag) => typeof tag === 'string') : [],
    shared: false,
  };
};

export type ParsedBackup = { breads: BreadInput[]; skipped: number };

export const parseBreadsJson = (text: string): ParsedBackup | null => {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  const list = isRecord(data) ? data.breads : Array.isArray(data) ? data : null;
  if (!Array.isArray(list)) return null;

  const breads = list.flatMap((item) => {
    const bread = toBread(item);

    return bread ? [bread] : [];
  });

  return { breads, skipped: list.length - breads.length };
};

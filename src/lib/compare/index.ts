import { t, type TranslationKey } from '@/i18n';
import { formatDate } from '@/lib/format';
import { analyzeNutrition } from '@/lib/nutrition';
import type { Bread } from '@/lib/types';

export type CompareRow = {
  key: string;
  label: string;
  a: string | null;
  b: string | null;
  differs: boolean;
};

type Field = {
  key: string;
  label: TranslationKey;
  value: (bread: Bread, locale: string) => string | number | null | undefined;
  unit?: string;
};

const FIELDS: Field[] = [
  { key: 'baked_on', label: 'edit.bakedOn', value: (b, locale) => formatDate(b.baked_on, locale) },
  {
    key: 'bread_type',
    label: 'breadType.label',
    value: (b) => (b.bread_type ? t(`breadType.${b.bread_type}` as TranslationKey) : null),
  },
  { key: 'flour', label: 'edit.flour', value: (b) => b.flour },
  { key: 'hydration', label: 'edit.hydration', value: (b) => b.hydration_pct, unit: '%' },
  { key: 'preferment', label: 'edit.preferment', value: (b) => b.preferment_pct, unit: '%' },
  { key: 'starter', label: 'edit.starter', value: (b) => b.starter },
  { key: 'dough_temp', label: 'edit.doughTemp', value: (b) => b.dough_temp_c, unit: '°C' },
  { key: 'autolyse', label: 'edit.autolyse', value: (b) => b.autolyse_min, unit: 'min' },
  { key: 'bulk', label: 'edit.bulkHours', value: (b) => b.bulk_hours, unit: 'h' },
  { key: 'bulk_temp', label: 'edit.bulkTemp', value: (b) => b.bulk_temp_c, unit: '°C' },
  { key: 'folds', label: 'edit.folds', value: (b) => b.folds },
  { key: 'proof', label: 'edit.proofHours', value: (b) => b.proof_hours, unit: 'h' },
  { key: 'oven', label: 'edit.oven', value: (b) => b.oven_temp_c, unit: '°C' },
  { key: 'bake_time', label: 'edit.bakeTime', value: (b) => b.bake_minutes, unit: 'min' },
  { key: 'internal', label: 'edit.internalTemp', value: (b) => b.internal_temp_c, unit: '°C' },
  { key: 'dough_weight', label: 'edit.doughWeight', value: (b) => b.dough_weight_g, unit: 'g' },
  { key: 'weight', label: 'edit.weight', value: (b) => b.weight_g, unit: 'g' },
  {
    key: 'kcal',
    label: 'nutrition.tileLabel',
    value: (b) => analyzeNutrition(b.ingredients, b.weight_g, b.dough_weight_g)?.per100g,
    unit: 'kcal',
  },
  { key: 'rating', label: 'edit.ratingOverall', value: (b) => b.rating },
  { key: 'crust', label: 'edit.ratingCrust', value: (b) => b.crust_rating },
  { key: 'crumb', label: 'edit.ratingCrumb', value: (b) => b.crumb_rating },
  { key: 'flavor', label: 'edit.ratingFlavor', value: (b) => b.flavor_rating },
];

const display = (value: string | number | null | undefined, unit?: string): string | null => {
  if (value === null || value === undefined || value === '') return null;

  return unit ? `${value} ${unit}` : String(value);
};

export const compareBreads = (a: Bread, b: Bread, locale: string): CompareRow[] =>
  FIELDS.map((field) => {
    const left = display(field.value(a, locale), field.unit);
    const right = display(field.value(b, locale), field.unit);

    return { key: field.key, label: t(field.label), a: left, b: right, differs: left !== right };
  }).filter((row) => row.a !== null || row.b !== null);

export const ingredientDiff = (a: Bread, b: Bread) => {
  const names = [...new Set([...a.ingredients, ...b.ingredients].map((i) => i.name))];

  return names.map((name) => ({
    name,
    a: a.ingredients.find((i) => i.name === name)?.grams ?? null,
    b: b.ingredients.find((i) => i.name === name)?.grams ?? null,
  }));
};

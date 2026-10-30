import type { RatingKey } from '@/constants/rating-icons';
import type { TranslationKey } from '@/i18n';
import { formatDate } from '@/lib/format';
import { bakeLossPct } from '@/lib/formula';
import type { Bread } from '@/lib/types';

export type Fact = [label: string, value: string | null];
export type TastingRow = [kind: RatingKey, label: string, value: number | null];

export type FactGroups = {
  overview: Fact[];
  fermentation: Fact[];
  baking: Fact[];
  tasting: TastingRow[];
};

type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;

const join = (...parts: (string | null | false)[]) => parts.filter(Boolean).join(' · ') || null;

/** The label / value rows shown on the bread detail screen. Empty values are kept as null and hidden by the cards. */
export const buildFactGroups = (bread: Bread, t: Translate, locale: string): FactGroups => {
  const hours = (n: number | null) => (n ? `${n} ${t('unit.h')}` : null);
  const loss = bakeLossPct(bread.dough_weight_g, bread.weight_g);

  return {
    overview: [
      [t('detail.baked'), formatDate(bread.baked_on, locale)],
      [t('detail.type'), bread.bread_type ? t(`breadType.${bread.bread_type}` as TranslationKey) : null],
      [t('detail.flour'), bread.flour],
      [t('detail.hydration'), bread.hydration_pct ? `${bread.hydration_pct} %` : null],
      [t('detail.preferment'), join(bread.preferment_pct ? `${bread.preferment_pct} %` : null, bread.starter)],
    ],
    fermentation: [
      [t('detail.doughTemp'), bread.dough_temp_c ? `${bread.dough_temp_c} °C` : null],
      [t('detail.autolyse'), bread.autolyse_min ? `${bread.autolyse_min} ${t('unit.min')}` : null],
      [t('detail.bulk'), join(hours(bread.bulk_hours), bread.bulk_temp_c ? `${bread.bulk_temp_c} °C` : null)],
      [t('detail.folds'), bread.folds ? String(bread.folds) : null],
      [t('detail.proof'), join(hours(bread.proof_hours), bread.proof_cold && t('detail.cold'))],
    ],
    baking: [
      [t('detail.oven'), bread.oven_temp_c ? `${bread.oven_temp_c} °C` : null],
      [t('detail.bakeTime'), bread.bake_minutes ? `${bread.bake_minutes} ${t('unit.min')}` : null],
      [t('detail.vessel'), bread.bake_vessel ? t(`vessel.${bread.bake_vessel}` as TranslationKey) : null],
      [t('detail.steam'), bread.steam ? t('detail.yes') : null],
      [t('detail.internalTemp'), bread.internal_temp_c ? `${bread.internal_temp_c} °C` : null],
      [t('detail.doughWeight'), bread.dough_weight_g ? `${bread.dough_weight_g} g` : null],
      [t('detail.weight'), bread.weight_g ? `${bread.weight_g} g` : null],
      [t('detail.bakeLoss'), loss !== null ? `${loss} %` : null],
    ],
    tasting: [
      ['crust', t('edit.ratingCrust'), bread.crust_rating],
      ['spring', t('edit.ratingSpring'), bread.spring_rating],
      ['crumb', t('edit.ratingCrumb'), bread.crumb_rating],
      ['aroma', t('edit.ratingAroma'), bread.aroma_rating],
      ['flavor', t('edit.ratingFlavor'), bread.flavor_rating],
    ],
  };
};

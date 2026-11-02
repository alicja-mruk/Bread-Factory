import type { RatingKey } from '@/constants/rating-icons';
import type { TranslationKey } from '@/i18n';
import type { CommunityIconName } from '@/components/ui';
import { formatDate } from '@/lib/format';
import { bakeLossPct } from '@/lib/formula';
import { analyzeNutrition, type Nutrition } from '@/lib/nutrition';
import type { Bread } from '@/lib/types';

export type Fact = { label: string; value: string | null; icon: CommunityIconName };
export type Highlight = { key: string; label: string; value: string; icon: CommunityIconName };
export type TastingRow = [kind: RatingKey, label: string, value: number | null];

export type FactGroups = {
  highlights: Highlight[];
  nutrition: Nutrition | null;
  overview: Fact[];
  fermentation: Fact[];
  baking: Fact[];
  tasting: TastingRow[];
};

type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;

const join = (...parts: (string | null | false)[]) => parts.filter(Boolean).join(' · ') || null;

export const buildFactGroups = (bread: Bread, t: Translate, locale: string): FactGroups => {
  const hours = (n: number | null) => (n ? `${n} ${t('unit.h')}` : null);
  const loss = bakeLossPct(bread.dough_weight_g, bread.weight_g);

  const nutrition = analyzeNutrition(bread.ingredients, bread.weight_g, bread.dough_weight_g);

  const highlights: (Highlight | null)[] = [
    nutrition
      ? {
          key: 'kcal',
          label: t('nutrition.tileLabel'),
          value: t('nutrition.kcal', { value: nutrition.per100g }),
          icon: 'lightning-bolt-outline',
        }
      : null,
    bread.hydration_pct
      ? {
          key: 'hydration',
          label: t('detail.hydration'),
          value: `${bread.hydration_pct} %`,
          icon: 'water-percent',
        }
      : null,
    bread.weight_g
      ? {
          key: 'weight',
          label: t('detail.weight'),
          value: `${bread.weight_g} g`,
          icon: 'scale-balance',
        }
      : null,
    bread.bake_minutes
      ? {
          key: 'bake',
          label: t('detail.bakeTime'),
          value: `${bread.bake_minutes} ${t('unit.min')}`,
          icon: 'timer-outline',
        }
      : null,
  ];

  return {
    highlights: highlights.filter((h): h is Highlight => h !== null),
    nutrition,
    overview: [
      {
        label: t('detail.baked'),
        value: formatDate(bread.baked_on, locale),
        icon: 'calendar-outline',
      },
      {
        label: t('detail.type'),
        value: bread.bread_type ? t(`breadType.${bread.bread_type}` as TranslationKey) : null,
        icon: 'bread-slice-outline',
      },
      { label: t('detail.flour'), value: bread.flour, icon: 'grain' },
      {
        label: t('detail.preferment'),
        value: join(bread.preferment_pct ? `${bread.preferment_pct} %` : null, bread.starter),
        icon: 'flask-outline',
      },
    ],
    fermentation: [
      {
        label: t('detail.doughTemp'),
        value: bread.dough_temp_c ? `${bread.dough_temp_c} °C` : null,
        icon: 'thermometer',
      },
      {
        label: t('detail.autolyse'),
        value: bread.autolyse_min ? `${bread.autolyse_min} ${t('unit.min')}` : null,
        icon: 'timer-sand',
      },
      {
        label: t('detail.bulk'),
        value: join(hours(bread.bulk_hours), bread.bulk_temp_c ? `${bread.bulk_temp_c} °C` : null),
        icon: 'clock-outline',
      },
      { label: t('detail.folds'), value: bread.folds ? String(bread.folds) : null, icon: 'repeat' },
      {
        label: t('detail.proof'),
        value: join(hours(bread.proof_hours), bread.proof_cold && t('detail.cold')),
        icon: bread.proof_cold ? 'snowflake' : 'timer-outline',
      },
    ],
    baking: [
      {
        label: t('detail.oven'),
        value: bread.oven_temp_c ? `${bread.oven_temp_c} °C` : null,
        icon: 'fire',
      },
      {
        label: t('detail.vessel'),
        value: bread.bake_vessel ? t(`vessel.${bread.bake_vessel}` as TranslationKey) : null,
        icon: 'pot-steam-outline',
      },
      {
        label: t('detail.steam'),
        value: bread.steam ? t('detail.yes') : null,
        icon: 'water-outline',
      },
      {
        label: t('detail.internalTemp'),
        value: bread.internal_temp_c ? `${bread.internal_temp_c} °C` : null,
        icon: 'thermometer-check',
      },
      {
        label: t('detail.doughWeight'),
        value: bread.dough_weight_g ? `${bread.dough_weight_g} g` : null,
        icon: 'scale',
      },
      {
        label: t('detail.weight'),
        value: bread.weight_g ? `${bread.weight_g} g` : null,
        icon: 'scale-balance',
      },
      {
        label: t('detail.bakeLoss'),
        value: loss !== null ? `${loss} %` : null,
        icon: 'trending-down',
      },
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

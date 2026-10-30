import { View } from 'react-native';

import { CardTitle } from '@/components/bread-detail/card-title';
import { FactRows } from '@/components/bread-detail/fact-rows';
import { AppText, Card, Divider, InfoNote } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { Fact } from '@/lib/bread-facts';
import { SLICE_GRAMS, type Nutrition } from '@/lib/nutrition';

type NutritionCardProps = { nutrition: Nutrition | null };

export const NutritionCard = ({ nutrition }: NutritionCardProps) => {
  const { t } = useI18n();

  if (!nutrition) return null;

  const facts: Fact[] = [
    {
      label: t('nutrition.total'),
      value: t('nutrition.kcal', { value: nutrition.totalKcal }),
      icon: 'fire',
    },
    {
      label: t('nutrition.per100g'),
      value: t('nutrition.kcal', { value: nutrition.per100g }),
      icon: 'scale-balance',
    },
    {
      label: t('nutrition.perSlice', { grams: SLICE_GRAMS }),
      value: t('nutrition.kcal', { value: nutrition.perSlice }),
      icon: 'bread-slice-outline',
    },
  ];
  const sources = nutrition.lines.filter((line) => line.kcal > 0).sort((a, b) => b.kcal - a.kcal);

  return (
    <Card reveal style={{ gap: 0 }}>
      <CardTitle icon="lightning-bolt-outline" title={t('nutrition.title')} />
      <FactRows facts={facts} />
      {sources.length > 0 ? (
        <View style={{ gap: 6, paddingTop: 14 }}>
          <AppText variant="label" secondary>
            {t('nutrition.sources')}
          </AppText>
          {sources.map((line, i) => (
            <View key={line.name}>
              {i > 0 ? <Divider /> : null}
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 }}
              >
                <AppText style={{ flex: 1, fontSize: 15 }}>{line.name}</AppText>
                <AppText secondary style={{ fontSize: 15 }}>
                  {t('nutrition.kcal', { value: line.kcal })}
                </AppText>
                <AppText
                  style={{ minWidth: 52, textAlign: 'right', fontSize: 15, fontWeight: '700' }}
                >
                  {Math.round((line.kcal / nutrition.totalKcal) * 100)} %
                </AppText>
              </View>
            </View>
          ))}
        </View>
      ) : null}
      <View style={{ gap: 10, paddingTop: 14 }}>
        {nutrition.unknown.length > 0 ? (
          <InfoNote text={t('nutrition.unknown', { names: nutrition.unknown.join(', ') })} />
        ) : null}
      </View>
    </Card>
  );
};

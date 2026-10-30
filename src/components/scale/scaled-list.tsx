import { View } from 'react-native';

import { AppText, Divider } from '@/components/ui';
import { useI18n } from '@/i18n';
import { analyzeFormula } from '@/lib/formula';
import type { Ingredient } from '@/lib/types';

type ScaledListProps = { original: Ingredient[]; scaled: Ingredient[] };

export const ScaledList = ({ original, scaled }: ScaledListProps) => {
  const { t } = useI18n();
  const formula = analyzeFormula(scaled);

  return (
    <View>
      {scaled.map((ingredient, i) => {
        const pct = formula.pct(ingredient.grams);
        const before = original[i]?.grams;

        return (
          <View key={`${ingredient.name}-${i}`}>
            {i > 0 ? <Divider /> : null}
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 }}
            >
              <View style={{ flex: 1 }}>
                <AppText style={{ fontSize: 16 }}>{ingredient.name}</AppText>
                {before ? (
                  <AppText secondary style={{ fontSize: 13 }}>
                    {t('scale.original', { value: before })}
                  </AppText>
                ) : null}
              </View>
              <AppText style={{ fontSize: 18, fontWeight: '700' }}>
                {ingredient.grams ? `${ingredient.grams} g` : ''}
              </AppText>
              <AppText secondary style={{ minWidth: 56, textAlign: 'right', fontSize: 15 }}>
                {pct !== null ? `${pct} %` : ''}
              </AppText>
            </View>
          </View>
        );
      })}
    </View>
  );
};

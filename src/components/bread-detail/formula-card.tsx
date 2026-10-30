import { View } from 'react-native';

import { AppText, Card } from '@/components/ui';
import { useI18n } from '@/i18n';
import { analyzeFormula } from '@/lib/formula';
import type { Ingredient } from '@/lib/types';

/** Ingredients with grams and baker's percentage. Hidden for an empty list. */
export const FormulaCard = ({ ingredients }: { ingredients: Ingredient[] }) => {
  const { t } = useI18n();
  if (ingredients.length === 0) return null;
  const formula = analyzeFormula(ingredients);
  return (
    <Card>
      <AppText variant="label" secondary>
        {t('detail.formula')}
      </AppText>
      {ingredients.map((ing, i) => {
        const pct = formula.pct(ing.grams);
        return (
          <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
            <AppText style={{ flex: 1 }}>{ing.name}</AppText>
            <AppText secondary>
              {ing.grams ? `${ing.grams} g` : ''}
              {pct !== null ? `  ·  ${pct} %` : ''}
            </AppText>
          </View>
        );
      })}
    </Card>
  );
};

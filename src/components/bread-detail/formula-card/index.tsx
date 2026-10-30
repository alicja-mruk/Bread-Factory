import { View } from 'react-native';

import { CardTitle } from '@/components/bread-detail/card-title';
import { AppText, Card, Divider } from '@/components/ui';
import { useI18n } from '@/i18n';
import { analyzeFormula } from '@/lib/formula';
import type { Ingredient } from '@/lib/types';

type FormulaCardProps = { ingredients: Ingredient[] };

export const FormulaCard = ({ ingredients }: FormulaCardProps) => {
  const { t } = useI18n();

  if (ingredients.length === 0) return null;
  const formula = analyzeFormula(ingredients);

  return (
    <Card reveal style={{ gap: 0 }}>
      <CardTitle icon="flask-outline" title={t('detail.formula')} />
      <AppText secondary style={{ fontSize: 14, marginBottom: 6 }}>
        {t('formula.percentHelp')}
      </AppText>
      {ingredients.map((ing, i) => {
        const pct = formula.pct(ing.grams);

        return (
          <View key={i}>
            {i > 0 ? <Divider /> : null}
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 }}
            >
              <AppText style={{ flex: 1, fontSize: 16 }}>{ing.name}</AppText>
              <AppText secondary style={{ fontSize: 15 }}>
                {ing.grams ? `${ing.grams} g` : ''}
              </AppText>
              <AppText
                style={{ minWidth: 64, textAlign: 'right', fontSize: 16, fontWeight: '700' }}
              >
                {pct !== null ? `${pct} %` : ''}
              </AppText>
            </View>
          </View>
        );
      })}
    </Card>
  );
};

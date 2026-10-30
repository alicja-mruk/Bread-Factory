import { View } from 'react-native';

import { AppText, Card, Divider } from '@/components/ui';
import { useI18n } from '@/i18n';
import { ingredientDiff } from '@/lib/compare';
import { useTheme } from '@/lib/theme';
import type { Bread } from '@/lib/types';

type IngredientDiffProps = { a: Bread; b: Bread };

const grams = (value: number | null) => (value === null ? '—' : `${value} g`);

export const IngredientDiff = ({ a, b }: IngredientDiffProps) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const rows = ingredientDiff(a, b);

  return (
    <Card style={{ gap: 0 }}>
      <AppText variant="heading" style={{ fontSize: 18, marginBottom: 6 }}>
        {t('compare.ingredients')}
      </AppText>
      {rows.map((row, i) => {
        const differs = row.a !== row.b;

        return (
          <View key={row.name}>
            {i > 0 ? <Divider /> : null}
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}
            >
              <AppText style={{ flex: 1.4, fontSize: 15 }}>{row.name}</AppText>
              {[row.a, row.b].map((value, index) => (
                <AppText
                  key={index}
                  style={{
                    flex: 1,
                    textAlign: 'right',
                    fontSize: 15,
                    fontWeight: differs ? '700' : '400',
                    color: differs ? colors.primary : colors.text,
                  }}
                >
                  {grams(value)}
                </AppText>
              ))}
            </View>
          </View>
        );
      })}
    </Card>
  );
};

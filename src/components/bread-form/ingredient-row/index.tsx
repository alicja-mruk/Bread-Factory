import { View } from 'react-native';
import Animated, { FadeInDown, FadeOutUp, LinearTransition } from 'react-native-reanimated';

import { AppText, Field, IconButton } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useI18n } from '@/i18n';
import type { IngredientRow as Row } from '@/lib/bread-form';
import { parseNumber } from '@/lib/format';
import { kcalPer100g } from '@/lib/nutrition';
import { useTheme } from '@/lib/theme';

type Props = {
  index: number;
  row: Row;
  pct: number | null;
  onRename: (name: string) => void;
  onAmount: (grams: string) => void;
  onKcal: (kcal: string) => void;
  onRemove: () => void;
};

export const IngredientRow = ({ index, row, pct, onRename, onAmount, onKcal, onRemove }: Props) => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const number = index + 1;
  const detected = kcalPer100g(row.name);
  const per100 = parseNumber(row.kcal) ?? detected;
  const grams = parseNumber(row.grams);
  const rowKcal = per100 !== null && grams ? Math.round((grams * per100) / 100) : null;

  return (
    <Animated.View
      entering={FadeInDown.duration(260)}
      exiting={FadeOutUp.duration(160)}
      layout={LinearTransition.duration(220)}
      style={{ gap: 8, padding: 12, borderRadius: Radius.md, backgroundColor: colors.surfaceAlt }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Field
          style={{ flex: 1 }}
          label=""
          accessibilityLabel={`${t('edit.ingredientName')} ${number}`}
          placeholder={t('edit.ingredientName')}
          value={row.name}
          onChangeText={onRename}
        />
        <IconButton
          icon="remove-circle-outline"
          label={t('edit.removeIngredient')}
          color={colors.danger}
          onPress={onRemove}
        />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Field
          style={{ flex: 1 }}
          label=""
          accessibilityLabel={`${t('edit.ingredientAmount')} ${number}`}
          placeholder={t('edit.ingredientAmount')}
          suffix={t('unit.g')}
          value={row.grams}
          onChangeText={onAmount}
          keyboardType="decimal-pad"
        />
        <View style={{ minWidth: 84, alignItems: 'flex-end' }}>
          <AppText style={{ fontSize: 22, fontWeight: '700' }}>
            {pct !== null ? `${pct} %` : ''}
          </AppText>
        </View>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Field
          style={{ flex: 1 }}
          label=""
          accessibilityLabel={`${t('edit.kcalPer100g')} ${number}`}
          placeholder={detected !== null ? String(detected) : t('nutrition.enter')}
          suffix={t('edit.kcalPer100g')}
          value={row.kcal}
          onChangeText={onKcal}
          keyboardType="decimal-pad"
        />
        <View style={{ minWidth: 84, alignItems: 'flex-end' }}>
          <AppText secondary style={{ fontSize: 16, fontWeight: '600' }}>
            {rowKcal !== null ? t('nutrition.kcal', { value: rowKcal }) : ''}
          </AppText>
        </View>
      </View>
    </Animated.View>
  );
};

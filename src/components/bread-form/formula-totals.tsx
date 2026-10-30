import { View } from 'react-native';

import { AppText } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useI18n } from '@/i18n';
import type { Formula } from '@/lib/formula';
import { useTheme } from '@/lib/theme';

type StatProps = { label: string; value: string };

const Stat = ({ label, value }: StatProps) => {
  const { colors } = useTheme();

  return (
    <View
      style={{
        flex: 1,
        gap: 2,
        padding: 12,
        borderRadius: Radius.md,
        backgroundColor: colors.surfaceAlt,
      }}
    >
      <AppText secondary numberOfLines={1} style={{ fontSize: 13 }}>
        {label}
      </AppText>
      <AppText numberOfLines={1} style={{ fontSize: 18, fontWeight: '700' }}>
        {value}
      </AppText>
    </View>
  );
};

type FormulaTotalsProps = { formula: Formula };

export const FormulaTotals = ({ formula }: FormulaTotalsProps) => {
  const { t } = useI18n();

  if (formula.flour <= 0) return null;

  return (
    <View style={{ gap: 8 }}>
      <AppText variant="label" secondary>
        {t('formula.totals')}
      </AppText>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Stat label={t('formula.totalFlour')} value={`${formula.flour} g`} />
        {formula.water > 0 ? (
          <Stat label={t('formula.totalWater')} value={`${formula.water} g`} />
        ) : null}
        {formula.saltPct !== null ? (
          <Stat label={t('formula.salt')} value={`${formula.saltPct} %`} />
        ) : null}
      </View>
    </View>
  );
};

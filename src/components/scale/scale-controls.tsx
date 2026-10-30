import { View } from 'react-native';

import { QuickValues } from '@/components/quick-values';
import { AppText, Field } from '@/components/ui';
import { useI18n } from '@/i18n';
import { roundGrams } from '@/lib/scale';

export const MULTIPLIERS = [0.5, 1, 1.5, 2, 3] as const;

type ScaleControlsProps = {
  target: string;
  baseGrams: number;
  factor: number | null;
  onTarget: (value: string) => void;
};

export const ScaleControls = ({ target, baseGrams, factor, onTarget }: ScaleControlsProps) => {
  const { t } = useI18n();

  return (
    <View style={{ gap: 14 }}>
      <Field
        label={t('scale.target')}
        suffix={t('unit.g')}
        value={target}
        onChangeText={onTarget}
        keyboardType="decimal-pad"
      />
      <View style={{ gap: 8 }}>
        <AppText variant="label" secondary>
          {t('scale.quick')}
        </AppText>
        <QuickValues
          values={MULTIPLIERS.map((m) => `×${m}`)}
          current={
            factor !== null && MULTIPLIERS.includes((Math.round(factor * 100) / 100) as never)
              ? `×${Math.round(factor * 100) / 100}`
              : ''
          }
          onPick={(value) => {
            if (value) onTarget(String(roundGrams(baseGrams * Number(value.slice(1)))));
          }}
        />
      </View>
      {factor !== null ? (
        <AppText secondary>{t('scale.factor', { value: Math.round(factor * 100) / 100 })}</AppText>
      ) : null}
    </View>
  );
};

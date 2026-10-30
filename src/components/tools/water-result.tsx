import { MaterialCommunityIcons } from '@expo/vector-icons';
import { View } from 'react-native';

import { AppText, Card, type CommunityIconName } from '@/components/ui';
import { useI18n, type TranslationKey } from '@/i18n';
import type { WaterStatus, WaterTemperature } from '@/lib/dough-temperature';
import { useTheme } from '@/lib/theme';

const STATUS_TEXT: Record<WaterStatus, TranslationKey> = {
  ok: 'water.ok',
  ice: 'water.ice',
  hot: 'water.hot',
};

const STATUS_ICON: Record<WaterStatus, CommunityIconName> = {
  ok: 'thermometer-water',
  ice: 'snowflake',
  hot: 'fire-alert',
};

type WaterResultProps = { result: WaterTemperature | null };

export const WaterResult = ({ result }: WaterResultProps) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const accent = result?.status === 'hot' ? colors.danger : colors.primary;

  return (
    <Card style={{ alignItems: 'center', gap: 6, paddingVertical: 24 }}>
      <AppText variant="label" secondary>
        {t('water.result')}
      </AppText>
      {result ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <MaterialCommunityIcons name={STATUS_ICON[result.status]} size={36} color={accent} />
            <AppText variant="display" style={{ fontSize: 52, lineHeight: 58, color: accent }}>
              {result.status === 'ice' ? '0' : result.celsius} °C
            </AppText>
          </View>
          <AppText secondary style={{ textAlign: 'center' }}>
            {t(STATUS_TEXT[result.status])}
          </AppText>
        </>
      ) : (
        <AppText secondary>—</AppText>
      )}
    </Card>
  );
};

import { MaterialCommunityIcons } from '@expo/vector-icons';
import { View } from 'react-native';

import { AppText, Card, Divider } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';
import { STAGE_LABEL, formatMinutes, type Stage, type StageKey } from '@/lib/timers';

const STAGE_ICON: Record<
  StageKey,
  'timer-sand' | 'bread-slice-outline' | 'weather-night' | 'fire'
> = {
  autolyse: 'timer-sand',
  bulk: 'bread-slice-outline',
  proof: 'weather-night',
  bake: 'fire',
};

type StageListProps = { stages: Stage[]; currentKey?: StageKey | null; doneKeys?: StageKey[] };

export const StageList = ({ stages, currentKey = null, doneKeys = [] }: StageListProps) => {
  const { t } = useI18n();
  const { colors } = useTheme();

  return (
    <Card style={{ gap: 0 }}>
      {stages.map((stage, i) => {
        const done = doneKeys.includes(stage.key);
        const active = stage.key === currentKey;

        return (
          <View key={stage.key}>
            {i > 0 ? <Divider /> : null}
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}
            >
              <MaterialCommunityIcons
                name={done ? 'check-circle-outline' : STAGE_ICON[stage.key]}
                size={22}
                color={active || done ? colors.primary : colors.textSecondary}
              />
              <AppText style={{ flex: 1, fontWeight: active ? '700' : '400' }}>
                {t(STAGE_LABEL[stage.key])}
              </AppText>
              <AppText secondary>
                {formatMinutes(stage.minutes, t('unit.h'), t('unit.min'))}
              </AppText>
            </View>
          </View>
        );
      })}
    </Card>
  );
};

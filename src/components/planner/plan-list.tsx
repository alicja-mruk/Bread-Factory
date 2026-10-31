import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText, Card } from '@/components/ui';
import { useI18n } from '@/i18n';
import { STAGE_LABEL, formatMinutes, type TimelineEntry } from '@/lib/timers';

type PlanListProps = { plan: TimelineEntry[]; formatTime: (at: number) => string };

export const PlanList = ({ plan, formatTime }: PlanListProps) => {
  const { t } = useI18n();

  return (
    <Card style={{ gap: 12 }}>
      {plan.map((entry, index) => (
        <Animated.View
          key={entry.key}
          entering={FadeInDown.duration(240).delay(index * 60)}
          style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}
        >
          <View style={{ flex: 1 }}>
            <AppText>{t(STAGE_LABEL[entry.key])}</AppText>
            <AppText variant="small" secondary>
              {formatMinutes(entry.minutes, t('unit.h'), t('unit.min'))}
            </AppText>
          </View>
          <AppText variant="heading" style={{ fontSize: 18 }}>
            {formatTime(entry.startsAt)}
          </AppText>
        </Animated.View>
      ))}
    </Card>
  );
};

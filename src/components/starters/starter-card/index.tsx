import { router } from 'expo-router';
import { View } from 'react-native';

import { PressableScale } from '@/components/motion/pressable-scale';
import { AppText, Card } from '@/components/ui';
import { useI18n } from '@/i18n';
import { hoursSince, lastFeeding, starterStatus } from '@/lib/starters';
import { useTheme } from '@/lib/theme';
import type { Starter } from '@/lib/types';

type StarterCardProps = { starter: Starter; now: number };

export const StarterCard = ({ starter, now }: StarterCardProps) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const last = lastFeeding(starter.feedings);
  const status = starterStatus(starter.feedings, now);

  return (
    <PressableScale
      accessibilityRole="link"
      accessibilityLabel={starter.name}
      onPress={() => router.push({ pathname: '/starters/[id]', params: { id: starter.id } })}
    >
      <Card style={{ gap: 4 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
          <AppText variant="heading" style={{ fontSize: 19, flexShrink: 1 }}>
            {starter.name}
          </AppText>
          <AppText
            style={{
              fontSize: 14,
              fontWeight: '700',
              color: status === 'hungry' ? colors.danger : colors.primary,
            }}
          >
            {t(`starters.status.${status}`)}
          </AppText>
        </View>
        <AppText secondary>
          {last
            ? t('starters.fedAgo', { hours: hoursSince(last.fed_at, now) })
            : t('starters.neverFed')}
        </AppText>
        {starter.flour ? <AppText secondary>{starter.flour}</AppText> : null}
      </Card>
    </PressableScale>
  );
};

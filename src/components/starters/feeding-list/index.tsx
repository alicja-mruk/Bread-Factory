import { View } from 'react-native';

import { AppText, Card, Divider } from '@/components/ui';
import { useI18n } from '@/i18n';
import type { Feeding } from '@/lib/types';

type FeedingListProps = { feedings: Feeding[] };

export const FeedingList = ({ feedings }: FeedingListProps) => {
  const { t, locale } = useI18n();
  const sorted = [...feedings].sort((a, b) => b.fed_at.localeCompare(a.fed_at));

  return (
    <Card style={{ gap: 0 }}>
      <AppText variant="heading" style={{ fontSize: 18, marginBottom: 6 }}>
        {t('starters.history')}
      </AppText>
      {sorted.length === 0 ? <AppText secondary>{t('starters.noFeedings')}</AppText> : null}
      {sorted.map((feeding, i) => (
        <View key={feeding.id}>
          {i > 0 ? <Divider /> : null}
          <View style={{ paddingVertical: 10 }}>
            <AppText secondary style={{ fontSize: 13 }}>
              {new Date(feeding.fed_at).toLocaleString(locale, {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </AppText>
            <AppText>
              {t('starters.feedingLine', {
                starter: feeding.starter_g ?? 0,
                flour: feeding.flour_g ?? 0,
                water: feeding.water_g ?? 0,
              })}
            </AppText>
            {feeding.note ? <AppText secondary>{feeding.note}</AppText> : null}
          </View>
        </View>
      ))}
    </Card>
  );
};

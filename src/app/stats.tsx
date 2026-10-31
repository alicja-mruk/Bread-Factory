import { router } from 'expo-router';
import { View } from 'react-native';

import { InsightsCard } from '@/components/stats/insights-card';
import { Bar } from '@/components/stats/bar';
import { AppText, Card, InfoNote, Screen } from '@/components/ui';
import { useBreads } from '@/hooks/use-breads';
import { useI18n } from '@/i18n';
import { computeInsights } from '@/lib/insights';
import { computeStats } from '@/lib/stats';

const Stats = () => {
  const { t, locale } = useI18n();
  const { breads } = useBreads('');

  if (breads.length === 0) {
    return (
      <Screen>
        <InfoNote text={t('stats.empty')} />
      </Screen>
    );
  }

  const stats = computeStats(breads);
  const maxMonth = Math.max(...stats.months.map((m) => m.count), 1);
  const maxRating = Math.max(...stats.ratings, 1);
  const maxType = Math.max(...stats.types.map((x) => x.count), 1);
  const monthName = (month: string) =>
    new Date(`${month}-01T12:00:00`).toLocaleDateString(locale, { month: 'short' });

  return (
    <Screen>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Card style={{ flex: 1, alignItems: 'center' }}>
          <AppText variant="display" style={{ fontSize: 36 }}>
            {stats.total}
          </AppText>
          <AppText secondary>{t('stats.total')}</AppText>
        </Card>
        <Card style={{ flex: 1, alignItems: 'center' }}>
          <AppText variant="display" style={{ fontSize: 36 }}>
            {stats.averageRating ?? '—'}
          </AppText>
          <AppText secondary>{t('stats.average')}</AppText>
        </Card>
        <Card style={{ flex: 1, alignItems: 'center' }}>
          <AppText variant="display" style={{ fontSize: 36 }}>
            {stats.averageHydration ? `${stats.averageHydration}%` : '—'}
          </AppText>
          <AppText secondary>{t('stats.hydration')}</AppText>
        </Card>
      </View>

      <InsightsCard insights={computeInsights(breads)} />

      <Card>
        <AppText variant="label" secondary>
          {t('stats.months')}
        </AppText>
        {stats.months.map((m) => (
          <Bar key={m.month} label={monthName(m.month)} value={m.count} max={maxMonth} />
        ))}
      </Card>

      <Card>
        <AppText variant="label" secondary>
          {t('stats.ratings')}
        </AppText>
        {[5, 4, 3, 2, 1].map((star) => (
          <Bar key={star} label={`${star} ★`} value={stats.ratings[star - 1]} max={maxRating} />
        ))}
      </Card>

      {stats.types.length > 0 ? (
        <Card>
          <AppText variant="label" secondary>
            {t('stats.types')}
          </AppText>
          {stats.types.map((x) => (
            <Bar
              key={x.type}
              label={t(`breadType.${x.type}` as never)}
              value={x.count}
              max={maxType}
              display={x.average ? `${x.count} · ${x.average}` : String(x.count)}
            />
          ))}
        </Card>
      ) : null}

      {stats.top.length > 0 ? (
        <Card>
          <AppText variant="label" secondary>
            {t('stats.top')}
          </AppText>
          {stats.top.map((b) => (
            <AppText
              key={b.id}
              style={{ fontSize: 16, paddingVertical: 4 }}
              onPress={() => router.push({ pathname: '/bread/[id]', params: { id: b.id } })}
            >
              {b.title} · {b.rating} ★
            </AppText>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
};

export default Stats;

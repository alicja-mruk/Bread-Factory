import { AppText, Card } from '@/components/ui';
import { useI18n, type TranslationKey } from '@/i18n';
import type { Insight } from '@/lib/insights';

type InsightsCardProps = { insights: Insight[] };

export const InsightsCard = ({ insights }: InsightsCardProps) => {
  const { t } = useI18n();
  const band = (insight: Insight) =>
    insight.key === 'vessel' ? t(`vessel.${insight.best}` as TranslationKey) : insight.best;

  if (insights.length === 0) return null;

  return (
    <Card style={{ gap: 10 }}>
      <AppText variant="label" secondary>
        {t('stats.insights')}
      </AppText>
      {insights.map((insight) => (
        <AppText key={insight.key}>
          {t(`insight.${insight.key}` as TranslationKey, {
            band: band(insight),
            best: insight.bestAverage,
            other: insight.otherAverage,
            count: insight.bestCount,
          })}
        </AppText>
      ))}
      <AppText variant="small" secondary>
        {t('stats.insightsHelp')}
      </AppText>
    </Card>
  );
};

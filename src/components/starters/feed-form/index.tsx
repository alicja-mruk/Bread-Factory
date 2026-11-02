import { useState } from 'react';

import { QuickValues } from '@/components/quick-values';
import { AppText, Button, Card, Field } from '@/components/ui';
import { useI18n } from '@/i18n';
import { trackEvent } from '@/lib/analytics';
import { notify } from '@/lib/feedback';
import { parseNumber } from '@/lib/format';
import { RATIOS, feedingAmounts } from '@/lib/starters';
import { useAddFeeding } from '@/api/starters';

type FeedFormProps = { starterId: string; onFed: () => void | Promise<void> };

export const FeedForm = ({ starterId, onFed }: FeedFormProps) => {
  const { t } = useI18n();
  const [amount, setAmount] = useState('20');
  const [ratioKey, setRatioKey] = useState<string>(RATIOS[0].key);
  const [saving, setSaving] = useState(false);
  const addFeeding = useAddFeeding();
  const ratio = RATIOS.find((r) => r.key === ratioKey) ?? RATIOS[0];
  const starterG = parseNumber(amount);
  const amounts = starterG ? feedingAmounts(starterG, ratio) : null;

  const log = async () => {
    if (!amounts) return;
    setSaving(true);
    try {
      await addFeeding({ starterId, input: { ...amounts, note: null } });
      trackEvent('starter_fed', { ratio: ratioKey, amount_g: amounts.starter_g });
      notify(
        t('starters.fedTitle'),
        t('starters.feedingLine', {
          starter: amounts.starter_g,
          flour: amounts.flour_g,
          water: amounts.water_g,
        }),
        'success',
      );
      await onFed();
    } catch (e) {
      notify(t('common.error'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card style={{ gap: 14 }}>
      <AppText variant="heading" style={{ fontSize: 18 }}>
        {t('starters.feedTitle')}
      </AppText>
      <Field
        label={t('starters.amount')}
        suffix="g"
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
      />
      <AppText variant="label" secondary>
        {t('starters.ratio')}
      </AppText>
      <QuickValues
        values={RATIOS.map((r) => r.key)}
        current={ratioKey}
        onPick={(value) => value && setRatioKey(value)}
      />
      {amounts ? (
        <AppText>
          {t('starters.willAdd', { flour: amounts.flour_g, water: amounts.water_g })}
        </AppText>
      ) : null}
      <Button
        icon="restaurant-outline"
        label={t('starters.logFeeding')}
        onPress={log}
        loading={saving}
        disabled={!amounts}
      />
    </Card>
  );
};

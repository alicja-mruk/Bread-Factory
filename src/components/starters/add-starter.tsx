import { useState } from 'react';

import { Button, Card, Field } from '@/components/ui';
import { useI18n } from '@/i18n';
import { trackEvent } from '@/lib/analytics';
import { notify } from '@/lib/feedback';
import { parseNumber } from '@/lib/format';
import { useCreateStarter } from '@/api/starters';

export const AddStarter = () => {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [flour, setFlour] = useState('');
  const [hydration, setHydration] = useState('100');
  const [saving, setSaving] = useState(false);
  const createStarter = useCreateStarter();

  const save = async () => {
    if (!name.trim()) return notify(t('starters.nameRequired'));
    setSaving(true);
    try {
      await createStarter({
        name: name.trim(),
        flour: flour.trim() || null,
        hydration_pct: parseNumber(hydration),
        note: null,
      });
      trackEvent('starter_created', { hydration: parseNumber(hydration) ?? 100 });
      setName('');
      setFlour('');
    } catch (e) {
      notify(t('common.error'), (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card style={{ gap: 14 }}>
      <Field
        label={t('starters.name')}
        value={name}
        onChangeText={setName}
        placeholder={t('starters.namePlaceholder')}
      />
      <Field label={t('starters.flour')} value={flour} onChangeText={setFlour} />
      <Field
        label={t('starters.hydration')}
        suffix="%"
        value={hydration}
        onChangeText={setHydration}
        keyboardType="decimal-pad"
      />
      <Button icon="add" label={t('starters.save')} onPress={save} loading={saving} />
    </Card>
  );
};

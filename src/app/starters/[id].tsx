import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { FeedForm } from '@/components/starters/feed-form';
import { ReminderPicker } from '@/components/starters/reminder-picker';
import { FeedingList } from '@/components/starters/feeding-list';
import { AppText, Button, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';
import { confirm, notify } from '@/lib/feedback';
import { applyReminder, getReminderHours } from '@/lib/starters/reminders';
import { archiveStarter, getStarter } from '@/lib/starters/api';
import type { Starter } from '@/lib/types';

const StarterDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const [starter, setStarter] = useState<Starter | null>(null);

  const load = useCallback(
    () =>
      getStarter(id)
        .then(setStarter)
        .catch((e: Error) => notify(t('common.error'), e.message)),
    [id, t],
  );

  useEffect(() => {
    load();
  }, [load]);

  const onFed = async () => {
    await load();
    const hours = await getReminderHours(id);
    if (hours > 0 && starter) await applyReminder(id, starter.name, hours);
  };

  const archive = async () => {
    if (!starter) return;
    if (
      !(await confirm(t('starters.archive'), t('starters.archiveConfirm'), t('starters.archive')))
    )
      return;
    try {
      await archiveStarter(starter.id);
      router.back();
    } catch (e) {
      notify(t('common.error'), (e as Error).message);
    }
  };

  if (!starter) return null;

  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <AppText variant="title" style={{ fontSize: 26 }}>
          {starter.name}
        </AppText>
        {starter.flour ? <AppText secondary>{starter.flour}</AppText> : null}
      </View>
      <FeedForm starterId={starter.id} onFed={onFed} />
      <ReminderPicker starterId={starter.id} name={starter.name} />
      <FeedingList feedings={starter.feedings} />
      <Button
        variant="secondary"
        icon="archive-outline"
        label={t('starters.archive')}
        onPress={archive}
      />
    </Screen>
  );
};

export default StarterDetail;

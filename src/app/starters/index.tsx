import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { StarterCard } from '@/components/starters/starter-card';
import { AddStarter } from '@/components/starters/add-starter';
import { InfoNote, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';
import { notify } from '@/lib/feedback';
import { listStarters } from '@/lib/starters/api';
import type { Starter } from '@/lib/types';

const Starters = () => {
  const { t } = useI18n();
  const [starters, setStarters] = useState<Starter[] | null>(null);
  const [now] = useState(() => Date.now());

  const load = useCallback(
    () =>
      listStarters()
        .then(setStarters)
        .catch((e: Error) => notify(t('common.error'), e.message)),
    [t],
  );

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen>
      {starters?.length === 0 ? <InfoNote text={t('starters.empty')} /> : null}
      {starters?.map((starter) => (
        <StarterCard key={starter.id} starter={starter} now={now} />
      ))}
      <AddStarter onAdded={load} />
    </Screen>
  );
};

export default Starters;

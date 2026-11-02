import { useState } from 'react';

import { StarterCard } from '@/components/starters/starter-card';
import { AddStarter } from '@/components/starters/add-starter';
import { InfoNote, Screen } from '@/components/ui';
import { useStarters } from '@/api/starters';
import { useI18n } from '@/i18n';

const Starters = () => {
  const { t } = useI18n();
  const starters = useStarters();
  const [now] = useState(() => Date.now());

  return (
    <Screen>
      {starters?.length === 0 ? <InfoNote text={t('starters.empty')} /> : null}
      {starters?.map((starter) => (
        <StarterCard key={starter.id} starter={starter} now={now} />
      ))}
      <AddStarter />
    </Screen>
  );
};

export default Starters;

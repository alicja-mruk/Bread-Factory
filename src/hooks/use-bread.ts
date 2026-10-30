import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { useI18n } from '@/i18n';
import { getBread } from '@/lib/breads';
import { notify } from '@/lib/feedback';
import type { Bread } from '@/lib/types';

/** Loads one bread each time its screen gains focus (so edits show up when you come back). */
export const useBread = (id: string) => {
  const { t } = useI18n();
  const [bread, setBread] = useState<Bread | null>(null);
  const [missing, setMissing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getBread(id)
        .then((b) => {
          setBread(b);
          setMissing(!b);
        })
        .catch((e) => notify(t('detail.loadFailed'), (e as Error).message));
    }, [id, t]),
  );

  return { bread, missing };
};

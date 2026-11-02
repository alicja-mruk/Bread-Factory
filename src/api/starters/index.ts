import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { queryKeys, useInvalidating } from '@/api/query';
import { useRefetchOnFocus } from '@/hooks/use-refetch-on-focus';
import { useI18n } from '@/i18n';
import { notify } from '@/lib/feedback';
import {
  addFeeding,
  archiveStarter,
  createStarter,
  getStarter,
  listStarters,
} from '@/lib/starters/api';
import type { FeedingInput } from '@/lib/types';

const useNotifyOnError = (error: Error | null) => {
  const { t } = useI18n();

  useEffect(() => {
    if (error) notify(t('common.error'), error.message);
  }, [error, t]);
};

export const useStarters = () => {
  const query = useQuery({ queryKey: queryKeys.starters, queryFn: listStarters });
  useRefetchOnFocus(query.refetch);
  useNotifyOnError(query.error);

  return query.data ?? null;
};

export const useStarter = (id: string) => {
  const query = useQuery({ queryKey: queryKeys.starter(id), queryFn: () => getStarter(id) });
  useRefetchOnFocus(query.refetch);
  useNotifyOnError(query.error);

  return query.data ?? null;
};

export const useCreateStarter = () => useInvalidating(createStarter, [queryKeys.starters]);

export const useArchiveStarter = () => useInvalidating(archiveStarter, [queryKeys.starters]);

type FeedingArgs = { starterId: string; input: FeedingInput };

export const useAddFeeding = () =>
  useInvalidating(
    ({ starterId, input }: FeedingArgs) => addFeeding(starterId, input),
    [queryKeys.starters],
  );

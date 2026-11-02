import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';

import { queryKeys, useInvalidating } from '@/api/query';
import { useRefetchOnFocus } from '@/hooks/use-refetch-on-focus';
import { useI18n } from '@/i18n';
import {
  deleteBread,
  fetchIsAdmin,
  getBread,
  listBreads,
  saveBread,
  setFavorite,
} from '@/lib/breads';
import { DEFAULT_FILTERS, applyFilters, type BreadFilters } from '@/lib/bread-search';
import { notify } from '@/lib/feedback';
import type { Bread } from '@/lib/types';

const BREAD_KEYS: QueryKey[] = [queryKeys.breads, ['bread']];

export const useBreads = (filters: BreadFilters | string = DEFAULT_FILTERS) => {
  const resolved: BreadFilters =
    typeof filters === 'string' ? { ...DEFAULT_FILTERS, query: filters } : filters;
  const query = useQuery({ queryKey: queryKeys.breads, queryFn: listBreads });
  const [refreshing, setRefreshing] = useState(false);
  const { refetch } = query;

  useRefetchOnFocus(refetch);

  const refresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const all = query.data;
  const { query: text, favoritesOnly, tag, sort } = resolved;
  const breads = useMemo(
    () => applyFilters(all ?? [], { query: text, favoritesOnly, tag, sort }),
    [all, text, favoritesOnly, tag, sort],
  );

  return {
    breads,
    all: all ?? [],
    loading: query.isPending,
    error: query.error?.message ?? null,
    refreshing,
    refresh,
  };
};

export const useBread = (id: string) => {
  const { t } = useI18n();
  const query = useQuery({ queryKey: queryKeys.bread(id), queryFn: () => getBread(id) });
  const { refetch, error } = query;

  useRefetchOnFocus(refetch);

  useEffect(() => {
    if (error) notify(t('detail.loadFailed'), error.message);
  }, [error, t]);

  return { bread: query.data ?? null, missing: query.isSuccess && !query.data };
};

export const useIsAdmin = (): boolean => {
  const { data } = useQuery({
    queryKey: queryKeys.isAdmin,
    queryFn: fetchIsAdmin,
    staleTime: Infinity,
  });

  return data ?? false;
};

export const useSaveBread = () => useInvalidating(saveBread, BREAD_KEYS);

export const useDeleteBread = () => useInvalidating(deleteBread, BREAD_KEYS);

type FavoriteArgs = { id: string; favorite: boolean };

export const useSetFavorite = () => {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: ({ id, favorite }: FavoriteArgs) => setFavorite(id, favorite),
    onMutate: async ({ id, favorite }) => {
      const key = queryKeys.bread(id);
      await client.cancelQueries({ queryKey: key });
      const previous = client.getQueryData<Bread | null>(key);
      client.setQueryData<Bread | null>(key, (bread) => (bread ? { ...bread, favorite } : bread));

      return { previous, key };
    },
    onError: (_error, _args, context) => {
      if (context) client.setQueryData(context.key, context.previous);
    },
    onSettled: () =>
      Promise.all(BREAD_KEYS.map((queryKey) => client.invalidateQueries({ queryKey }))),
  });

  return mutateAsync;
};

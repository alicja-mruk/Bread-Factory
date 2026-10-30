import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { listBreads } from '@/lib/breads';
import { DEFAULT_FILTERS, applyFilters, type BreadFilters } from '@/lib/bread-search';
import type { Bread } from '@/lib/types';

export const useBreads = (filters: BreadFilters | string = DEFAULT_FILTERS) => {
  const resolved: BreadFilters =
    typeof filters === 'string' ? { ...DEFAULT_FILTERS, query: filters } : filters;
  const [all, setAll] = useState<Bread[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setError(null);
      setAll(await listBreads());
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const { query, favoritesOnly, tag, sort } = resolved;
  const breads = useMemo(
    () => applyFilters(all ?? [], { query, favoritesOnly, tag, sort }),
    [all, query, favoritesOnly, tag, sort],
  );

  return { breads, all: all ?? [], loading: all === null && !error, error, refreshing, refresh };
};

import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import { listBreads } from '@/lib/breads';
import { filterBreads } from '@/lib/bread-search';
import type { Bread } from '@/lib/types';

/** The user's breads, reloaded whenever the screen gains focus, filtered by `query`. */
export const useBreads = (query: string) => {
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

  const breads = useMemo(() => filterBreads(all ?? [], query), [all, query]);

  return { breads, loading: all === null && !error, error, refreshing, refresh };
};

import { Stack, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';

import { AddBreadButton } from '@/components/home/add-bread-button';
import { BreadCard } from '@/components/home/bread-card';
import { HomeEmpty } from '@/components/home/home-empty';
import { stagger } from '@/components/motion/enter';
import { HomeFilters } from '@/components/home/home-filters';
import { BreadGridSkeleton } from '@/components/skeleton';
import { IconButton } from '@/components/ui';
import { HomeMaxWidth, Spacing } from '@/constants/theme';
import { useBreads } from '@/api/breads';
import { DEFAULT_FILTERS, type BreadFilters } from '@/lib/bread-search';
import { allTags } from '@/lib/tags';
import { GRID_GAP, useGridColumns } from '@/hooks/use-grid-columns';
import { useI18n } from '@/i18n';
import { trackEvent } from '@/lib/analytics';
import { useTheme } from '@/lib/theme';

const Home = () => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [filters, setFilters] = useState<BreadFilters>(DEFAULT_FILTERS);
  const query = filters.query;
  const { breads, all, loading, error, refreshing, refresh } = useBreads(filters);
  const { columns, cardWidth } = useGridColumns();
  const resultCount = breads.length;

  useEffect(() => {
    const chars = query.trim().length;
    if (chars < 2) return;
    const timer = setTimeout(
      () => trackEvent('search_used', { chars, results: resultCount }),
      1000,
    );

    return () => clearTimeout(timer);
  }, [query, resultCount]);

  const changeFilters = (patch: Partial<BreadFilters>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    if ('favoritesOnly' in patch || 'tag' in patch || 'sort' in patch)
      trackEvent('filters_changed', {
        favorites: next.favoritesOnly,
        tag: next.tag !== null,
        sort: next.sort,
      });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center' }}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 4 }}>
              <IconButton
                icon="apps-outline"
                label={t('home.tools')}
                onPress={() => router.push('/tools')}
              />
              <IconButton
                icon="settings-outline"
                label={t('home.settings')}
                onPress={() => router.push('/settings')}
              />
            </View>
          ),
        }}
      />
      <View style={{ flex: 1, width: '100%', maxWidth: HomeMaxWidth }}>
        <FlatList
          key={columns}
          data={breads}
          numColumns={columns}
          keyExtractor={(b) => b.id}
          columnWrapperStyle={{ gap: GRID_GAP, paddingHorizontal: Spacing.md }}
          contentContainerStyle={{ gap: GRID_GAP, paddingBottom: 120 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              tintColor={colors.primary}
              onRefresh={refresh}
            />
          }
          ListHeaderComponent={
            <View style={styles.search}>
              <HomeFilters
                filters={filters}
                tags={allTags(all.map((b) => b.tags))}
                onChange={changeFilters}
              />
            </View>
          }
          ListEmptyComponent={
            loading ? (
              <BreadGridSkeleton columns={columns} cardWidth={cardWidth} />
            ) : (
              <HomeEmpty error={error} query={query} />
            )
          }
          renderItem={({ item, index }) => (
            <Animated.View
              entering={stagger(index)}
              exiting={FadeOut.duration(150)}
              layout={LinearTransition.duration(260)}
            >
              <BreadCard bread={item} width={cardWidth} />
            </Animated.View>
          )}
        />
      </View>

      <AddBreadButton />
    </View>
  );
};

const styles = StyleSheet.create({
  search: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm, gap: 10 },
});

export default Home;

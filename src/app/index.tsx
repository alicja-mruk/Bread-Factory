import { Stack, router } from 'expo-router';
import { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AddBreadButton } from '@/components/home/add-bread-button';
import { BreadCard } from '@/components/home/bread-card';
import { HomeEmpty } from '@/components/home/home-empty';
import { stagger } from '@/components/motion/enter';
import { SearchBar } from '@/components/search-bar';
import { BreadGridSkeleton } from '@/components/skeleton';
import { IconButton } from '@/components/ui';
import { HomeMaxWidth, Spacing } from '@/constants/theme';
import { useBreads } from '@/hooks/use-breads';
import { GRID_GAP, useGridColumns } from '@/hooks/use-grid-columns';
import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';

const Home = () => {
  const { colors } = useTheme();
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const { breads, loading, error, refreshing, refresh } = useBreads(query);
  const { columns, cardWidth } = useGridColumns();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center' }}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={{ flexDirection: 'row', gap: 4 }}>
              <IconButton
                icon="git-compare-outline"
                label={t('home.compare')}
                onPress={() => router.push('/compare')}
              />
              <IconButton
                icon="stats-chart-outline"
                label={t('home.stats')}
                onPress={() => router.push('/stats')}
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
              <SearchBar value={query} onChangeText={setQuery} placeholder={t('home.search')} />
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
            <Animated.View entering={stagger(index)}>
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
  search: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm },
});

export default Home;

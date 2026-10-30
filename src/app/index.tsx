import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Stack, router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, View, useWindowDimensions } from 'react-native';

import { SearchBar } from '@/components/search-bar';
import { AppText, BreadIcon, IconButton, Stars } from '@/components/ui';
import { useI18n } from '@/i18n';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { listBreads } from '@/lib/breads';
import { formatDate } from '@/lib/format';
import { useTheme } from '@/lib/theme';
import type { Bread } from '@/lib/types';

const GAP = 12;

export default function Home() {
  const { colors } = useTheme();
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const [breads, setBreads] = useState<Bread[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    try {
      setError(null);
      setBreads(await listBreads());
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return breads ?? [];
    return (breads ?? []).filter((b) =>
      [b.title, b.flour, b.notes, b.starter, ...b.ingredients.map((i) => i.name)]
        .filter(Boolean)
        .some((s) => s!.toLowerCase().includes(q)),
    );
  }, [breads, query]);

  const contentWidth = Math.min(width, MaxContentWidth + 240);
  const columns = contentWidth >= 900 ? 4 : contentWidth >= 560 ? 3 : 2;
  const cardWidth = (contentWidth - Spacing.md * 2 - GAP * (columns - 1)) / columns;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center' }}>
      <Stack.Screen
        options={{
          headerRight: () => <IconButton icon="settings-outline" label={t('home.settings')} onPress={() => router.push('/settings')} />,
        }}
      />
      <View style={{ flex: 1, width: '100%', maxWidth: MaxContentWidth + 240 }}>
        <FlatList
          key={columns}
          data={filtered}
          numColumns={columns}
          keyExtractor={(b) => b.id}
          columnWrapperStyle={{ gap: GAP, paddingHorizontal: Spacing.md }}
          contentContainerStyle={{ gap: GAP, paddingBottom: 120 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              tintColor={colors.primary}
              onRefresh={async () => {
                setRefreshing(true);
                await load();
                setRefreshing(false);
              }}
            />
          }
          ListHeaderComponent={
            <View style={styles.search}>
              <SearchBar value={query} onChangeText={setQuery} placeholder={t('home.search')} />
            </View>
          }
          ListEmptyComponent={
            breads === null && !error ? (
              <ActivityIndicator color={colors.primary} style={{ marginTop: 48 }} />
            ) : (
              <View style={{ alignItems: 'center', padding: Spacing.xl, gap: 8 }}>
                <BreadIcon size={56} name={error ? 'bread-slice-outline' : 'baguette'} />
                <AppText variant="heading">
                  {error ? t('home.loadFailed') : query ? t('home.noResultsTitle') : t('home.emptyTitle')}
                </AppText>
                <AppText secondary style={{ textAlign: 'center' }}>
                  {error ?? (query ? t('home.noResultsHelp') : t('home.emptyHelp'))}
                </AppText>
              </View>
            )
          }
          renderItem={({ item }) => <BreadCard bread={item} width={cardWidth} />}
        />
      </View>

      <Pressable
        accessibilityLabel={t('home.add')}
        accessibilityRole="button"
        onPress={() => router.push('/bread/edit')}
        style={({ pressed }) => [styles.fab, { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 }]}>
        <Ionicons name="add" size={32} color={colors.onPrimary} />
      </Pressable>
    </View>
  );
}

function BreadCard({ bread, width }: { bread: Bread; width: number }) {
  const { colors } = useTheme();
  const { locale } = useI18n();
  const cover = bread.photos[0]?.url;
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/bread/[id]', params: { id: bread.id } })}
      style={({ pressed }) => [
        styles.card,
        { width, backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}>
      {cover ? (
        <Image source={{ uri: cover }} style={{ width: '100%', aspectRatio: 1 }} contentFit="cover" transition={150} />
      ) : (
        <View style={{ width: '100%', aspectRatio: 1, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
          <BreadIcon size={44} color={colors.textSecondary} />
        </View>
      )}
      {bread.photos.length > 1 ? (
        <View style={styles.badge}>
          <Ionicons name="images" size={12} color="#fff" />
          <AppText variant="small" style={{ color: '#fff', fontSize: 12 }}>
            {bread.photos.length}
          </AppText>
        </View>
      ) : null}
      <View style={{ padding: 12, gap: 4 }}>
        <AppText variant="heading" numberOfLines={1} style={{ fontSize: 16 }}>
          {bread.title}
        </AppText>
        <AppText variant="small" secondary numberOfLines={1}>
          {formatDate(bread.baked_on, locale)}
          {bread.weight_g ? ` · ${bread.weight_g} g` : ''}
        </AppText>
        <Stars value={bread.rating} size={14} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  search: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.sm },
  card: { borderRadius: Radius.md, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 32,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
});

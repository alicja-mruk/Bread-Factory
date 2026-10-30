import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Stack, router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';

import { AppText, IconButton, Stars } from '@/components/ui';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { listBreads } from '@/lib/breads';
import { formatDate } from '@/lib/format';
import { useTheme } from '@/lib/theme';
import type { Bread } from '@/lib/types';

const GAP = 12;

export default function Home() {
  const { colors } = useTheme();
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
          headerRight: () => <IconButton icon="settings-outline" label="Settings" onPress={() => router.push('/settings')} />,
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
            <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="search" size={18} color={colors.textSecondary} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search by name, flour, ingredient…"
                placeholderTextColor={colors.textSecondary}
                style={{ flex: 1, color: colors.text, fontSize: 16, minHeight: 44 }}
              />
            </View>
          }
          ListEmptyComponent={
            breads === null && !error ? (
              <ActivityIndicator color={colors.primary} style={{ marginTop: 48 }} />
            ) : (
              <View style={{ alignItems: 'center', padding: Spacing.xl, gap: 8 }}>
                <AppText style={{ fontSize: 48 }}>{error ? '⚠️' : '🥖'}</AppText>
                <AppText variant="heading">{error ? 'Could not load breads' : query ? 'Nothing found' : 'No breads yet'}</AppText>
                <AppText secondary style={{ textAlign: 'center' }}>
                  {error ?? (query ? 'Try another search.' : 'Tap + to add your first loaf.')}
                </AppText>
              </View>
            )
          }
          renderItem={({ item }) => <BreadCard bread={item} width={cardWidth} />}
        />
      </View>

      <Pressable
        accessibilityLabel="Add bread"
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
          <AppText style={{ fontSize: 40 }}>🍞</AppText>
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
          {formatDate(bread.baked_on)}
          {bread.weight_g ? ` · ${bread.weight_g} g` : ''}
        </AppText>
        <Stars value={bread.rating} size={14} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    paddingHorizontal: 14,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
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

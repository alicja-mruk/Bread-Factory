import { useQuery, type QueryKey } from '@tanstack/react-query';
import { useEffect } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { EmptyState } from '@/components/empty-state';
import { BreadCard } from '@/components/home/bread-card';
import { BreadGridSkeleton } from '@/components/skeleton';
import { AppText } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useGridColumns } from '@/hooks/use-grid-columns';
import { useRefetchOnFocus } from '@/hooks/use-refetch-on-focus';
import { useI18n } from '@/i18n';
import { notify } from '@/lib/feedback';
import { groupByAuthor } from '@/lib/group-by-author';
import { useTheme } from '@/lib/theme';
import type { Bread } from '@/lib/types';

const GAP = 12;

type BreadFeedProps = {
  queryKey: QueryKey;
  load: () => Promise<Bread[]>;
  emptyTitle: string;
  emptyHelp: string;
  grouped?: boolean;
};

export const BreadFeed = ({
  queryKey,
  load,
  emptyTitle,
  emptyHelp,
  grouped = false,
}: BreadFeedProps) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { columns, cardWidth } = useGridColumns();
  const query = useQuery({ queryKey, queryFn: load });
  const { refetch, error } = query;
  const breads = query.isPending ? null : (query.data ?? []);

  useRefetchOnFocus(refetch);

  useEffect(() => {
    if (error) notify(t('home.loadFailed'), error.message);
  }, [error, t]);

  const empty = <EmptyState title={emptyTitle} help={emptyHelp} />;

  if (grouped) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <ScrollView
          contentContainerStyle={{ gap: 24, paddingVertical: Spacing.md, paddingBottom: 60 }}
        >
          {breads === null ? <BreadGridSkeleton columns={columns} cardWidth={cardWidth} /> : null}
          {breads?.length === 0 ? empty : null}
          {breads
            ? groupByAuthor(breads).map((group) => (
                <Animated.View
                  key={group.userId}
                  entering={FadeInDown.duration(260)}
                  style={{ gap: 12 }}
                >
                  <View style={{ paddingHorizontal: Spacing.md }}>
                    <AppText variant="heading" style={{ fontSize: 20 }}>
                      {group.name ?? t('detail.byBaker')}
                    </AppText>
                    <AppText secondary>{t('admin.count', { count: group.breads.length })}</AppText>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      flexWrap: 'wrap',
                      gap: GAP,
                      paddingHorizontal: Spacing.md,
                    }}
                  >
                    {group.breads.map((bread) => (
                      <BreadCard key={bread.id} bread={bread} width={cardWidth} />
                    ))}
                  </View>
                </Animated.View>
              ))
            : null}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center' }}>
      <FlatList
        key={columns}
        data={breads ?? []}
        numColumns={columns}
        keyExtractor={(b) => b.id}
        style={{ width: '100%' }}
        columnWrapperStyle={{ gap: GAP, paddingHorizontal: Spacing.md }}
        contentContainerStyle={{ gap: GAP, paddingTop: Spacing.md, paddingBottom: 60 }}
        ListEmptyComponent={
          breads === null ? <BreadGridSkeleton columns={columns} cardWidth={cardWidth} /> : empty
        }
        renderItem={({ item }) => <BreadCard bread={item} width={cardWidth} />}
      />
    </View>
  );
};

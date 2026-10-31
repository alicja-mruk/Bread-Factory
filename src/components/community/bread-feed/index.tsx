import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { BreadCard } from '@/components/home/bread-card';
import { BreadGridSkeleton } from '@/components/skeleton';
import { AppText, BreadIcon } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useGridColumns } from '@/hooks/use-grid-columns';
import { useI18n } from '@/i18n';
import { notify } from '@/lib/feedback';
import { groupByAuthor } from '@/lib/group-by-author';
import { useTheme } from '@/lib/theme';
import type { Bread } from '@/lib/types';

const GAP = 12;

type BreadFeedProps = {
  load: () => Promise<Bread[]>;
  emptyTitle: string;
  emptyHelp: string;
  grouped?: boolean;
};

export const BreadFeed = ({ load, emptyTitle, emptyHelp, grouped = false }: BreadFeedProps) => {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { columns, cardWidth } = useGridColumns();
  const [breads, setBreads] = useState<Bread[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      load()
        .then(setBreads)
        .catch((e: Error) => {
          setBreads([]);
          notify(t('home.loadFailed'), e.message);
        });
    }, [load, t]),
  );

  const empty = (
    <View style={{ alignItems: 'center', padding: Spacing.xl, gap: 8 }}>
      <BreadIcon size={56} name="baguette" />
      <AppText variant="heading">{emptyTitle}</AppText>
      <AppText secondary style={{ textAlign: 'center' }}>
        {emptyHelp}
      </AppText>
    </View>
  );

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
          breads === null ? (
            <BreadGridSkeleton columns={columns} cardWidth={cardWidth} />
          ) : (
            <View style={{ alignItems: 'center', padding: Spacing.xl, gap: 8 }}>
              <BreadIcon size={56} name="baguette" />
              <AppText variant="heading">{emptyTitle}</AppText>
              <AppText secondary style={{ textAlign: 'center' }}>
                {emptyHelp}
              </AppText>
            </View>
          )
        }
        renderItem={({ item }) => <BreadCard bread={item} width={cardWidth} />}
      />
    </View>
  );
};

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, View } from 'react-native';

import { BreadCard } from '@/components/home/bread-card';
import { BreadGridSkeleton } from '@/components/skeleton';
import { AppText, BreadIcon } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useGridColumns } from '@/hooks/use-grid-columns';
import { useI18n } from '@/i18n';
import { notify } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import type { Bread } from '@/lib/types';

const GAP = 12;

type BreadFeedProps = { load: () => Promise<Bread[]>; emptyTitle: string; emptyHelp: string };

export const BreadFeed = ({ load, emptyTitle, emptyHelp }: BreadFeedProps) => {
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

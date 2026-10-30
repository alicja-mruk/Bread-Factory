import { router } from 'expo-router';
import { View } from 'react-native';

import { CardTitle } from '@/components/bread-detail/card-title';
import { PressableScale } from '@/components/motion/pressable-scale';
import { AppText, Card, Divider, Stars } from '@/components/ui';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';
import type { Lineage } from '@/lib/lineage';
import type { Bread } from '@/lib/types';

type HistoryCardProps = { current: Bread; lineage: Lineage };

type EntryProps = { bread: Bread; caption: string; active?: boolean };

const Entry = ({ bread, caption, active = false }: EntryProps) => {
  const { locale } = useI18n();

  return (
    <PressableScale
      disabled={active}
      accessibilityRole="link"
      accessibilityLabel={bread.title}
      onPress={() => router.push({ pathname: '/bread/[id]', params: { id: bread.id } })}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 }}
    >
      <View style={{ flex: 1 }}>
        <AppText secondary style={{ fontSize: 12 }}>
          {caption}
        </AppText>
        <AppText style={{ fontWeight: active ? '700' : '400' }}>{bread.title}</AppText>
        <AppText secondary style={{ fontSize: 13 }}>
          {formatDate(bread.baked_on, locale)}
        </AppText>
      </View>
      <Stars value={bread.rating} size={14} />
    </PressableScale>
  );
};

export const HistoryCard = ({ current, lineage }: HistoryCardProps) => {
  const { t } = useI18n();
  const { ancestors, children } = lineage;
  if (ancestors.length === 0 && children.length === 0) return null;

  const entries = [
    ...ancestors.map((bread) => ({ bread, caption: t('history.from'), active: false })),
    { bread: current, caption: t('history.current'), active: true },
    ...children.map((bread) => ({ bread, caption: t('history.next'), active: false })),
  ];

  return (
    <Card reveal style={{ gap: 0 }}>
      <CardTitle icon="source-branch" title={t('history.title')} />
      {entries.map((entry, i) => (
        <View key={entry.bread.id}>
          {i > 0 ? <Divider /> : null}
          <Entry {...entry} />
        </View>
      ))}
    </Card>
  );
};

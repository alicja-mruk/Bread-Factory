import { View } from 'react-native';

import { AppText, Card } from '@/components/ui';
import type { Fact } from '@/lib/bread-facts';

/** Label / value rows in a card. Rows without a value are skipped, and an empty card is not shown. */
export const FactsCard = ({ title, facts }: { title: string | null; facts: Fact[] }) => {
  const rows = facts.filter(([, v]) => v);
  if (rows.length === 0) return null;
  return (
    <Card>
      {title ? (
        <AppText variant="label" secondary>
          {title}
        </AppText>
      ) : null}
      {rows.map(([k, v]) => (
        <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 16 }}>
          <AppText secondary>{k}</AppText>
          <AppText style={{ flexShrink: 1, textAlign: 'right', fontWeight: '600' }}>{v}</AppText>
        </View>
      ))}
    </Card>
  );
};

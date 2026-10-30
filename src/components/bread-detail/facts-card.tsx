import { View } from 'react-native';

import { AppText, Card } from '@/components/ui';
import type { Fact } from '@/lib/bread-facts';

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

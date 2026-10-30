import { MaterialCommunityIcons } from '@expo/vector-icons';
import { View } from 'react-native';

import { CardTitle } from '@/components/bread-detail/card-title';
import { AppText, Card, Divider, type CommunityIconName } from '@/components/ui';
import type { Fact } from '@/lib/bread-facts';
import { useTheme } from '@/lib/theme';

type FactsCardProps = { title: string | null; titleIcon?: CommunityIconName; facts: Fact[] };

export const FactsCard = ({ title, titleIcon = 'information-outline', facts }: FactsCardProps) => {
  const { colors } = useTheme();
  const rows = facts.filter((f) => f.value);
  if (rows.length === 0) return null;

  return (
    <Card reveal style={{ gap: 0 }}>
      {title ? <CardTitle icon={titleIcon} title={title} /> : null}
      {rows.map((fact, i) => (
        <View key={fact.label}>
          {i > 0 ? <Divider /> : null}
          <View
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 }}
          >
            <MaterialCommunityIcons name={fact.icon} size={20} color={colors.textSecondary} />
            <AppText secondary style={{ fontSize: 15, flexShrink: 0 }}>
              {fact.label}
            </AppText>
            <AppText style={{ flex: 1, textAlign: 'right', fontSize: 16, fontWeight: '600' }}>
              {fact.value}
            </AppText>
          </View>
        </View>
      ))}
    </Card>
  );
};

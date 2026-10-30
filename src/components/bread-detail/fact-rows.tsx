import { MaterialCommunityIcons } from '@expo/vector-icons';
import { View } from 'react-native';

import { AppText, Divider } from '@/components/ui';
import type { Fact } from '@/lib/bread-facts';
import { useTheme } from '@/lib/theme';

type FactRowsProps = { facts: Fact[] };

export const FactRows = ({ facts }: FactRowsProps) => {
  const { colors } = useTheme();

  return (
    <>
      {facts.map((fact, i) => (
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
    </>
  );
};

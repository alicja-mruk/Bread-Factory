import { MaterialCommunityIcons } from '@expo/vector-icons';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { stagger } from '@/components/motion/enter';

import { AppText } from '@/components/ui';
import { Radius } from '@/constants/theme';
import type { Highlight } from '@/lib/bread-facts';
import { useTheme } from '@/lib/theme';

type StatTilesProps = { items: Highlight[] };

export const StatTiles = ({ items }: StatTilesProps) => {
  const { colors } = useTheme();
  if (items.length === 0) return null;
  const perRow = items.length === 3 ? 3 : Math.min(items.length, 2);
  const basis = `${Math.floor(100 / perRow) - 4}%` as const;

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
      {items.map((item, i) => (
        <Animated.View
          key={item.key}
          entering={stagger(i, 80)}
          style={{
            flexGrow: 1,
            flexBasis: basis,
            gap: 10,
            padding: 14,
            borderRadius: Radius.md,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
          }}
        >
          <View
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.surfaceAlt,
            }}
          >
            <MaterialCommunityIcons name={item.icon} size={22} color={colors.primary} />
          </View>
          <View style={{ gap: 2 }}>
            <AppText variant="title" style={{ fontSize: perRow === 3 ? 22 : 26, lineHeight: 32 }}>
              {item.value}
            </AppText>
            <AppText secondary style={{ fontSize: 14 }}>
              {item.label}
            </AppText>
          </View>
        </Animated.View>
      ))}
    </View>
  );
};

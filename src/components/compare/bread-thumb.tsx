import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { View } from 'react-native';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/lib/theme';
import type { Bread } from '@/lib/types';

type BreadThumbProps = { bread: Bread; size: number };

export const BreadThumb = ({ bread, size }: BreadThumbProps) => {
  const { colors } = useTheme();
  const url = bread.photos[0]?.url;

  return url ? (
    <Image
      source={{ uri: url }}
      style={{ width: size, height: size, borderRadius: Radius.md }}
      contentFit="cover"
    />
  ) : (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: Radius.md,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <MaterialCommunityIcons name="bread-slice-outline" size={size / 2.5} color={colors.primary} />
    </View>
  );
};

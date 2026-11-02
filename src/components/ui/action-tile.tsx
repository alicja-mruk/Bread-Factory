import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { PressableScale } from '@/components/motion/pressable-scale';

import type { IconName } from '@/components/ui/icons';
import { Font } from '@/constants/fonts';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

type ActionTileProps = {
  label: string;
  icon: IconName;
  onPress: () => void;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export const ActionTile = ({ label, icon, onPress, loading, style }: ActionTileProps) => {
  const { colors } = useTheme();

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={loading}
      style={[styles.tile, { backgroundColor: colors.surfaceAlt }, style]}
    >
      {loading ? (
        <ActivityIndicator color={colors.text} style={{ height: 22 }} />
      ) : (
        <Ionicons name={icon} size={22} color={colors.text} />
      )}
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={[styles.label, { color: colors.text }]}
      >
        {label}
      </Text>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  tile: {
    minHeight: 64,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  label: { fontFamily: Font.medium, fontSize: 12, textAlign: 'center' },
});

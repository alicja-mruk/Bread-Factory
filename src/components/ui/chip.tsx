import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import type { CommunityIconName, IconName } from '@/components/ui/icons';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

type ChipProps = {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  /** Icon from the Material Community set (it has cooking icons Ionicons lacks). */
  communityIcon?: CommunityIconName;
  selected?: boolean;
};

export const Chip = ({ label, onPress, icon, communityIcon, selected }: ChipProps) => {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: selected ? colors.primary : colors.surfaceAlt, borderColor: selected ? colors.primary : colors.border, opacity: pressed ? 0.7 : 1 },
      ]}>
      {communityIcon ? (
        <MaterialCommunityIcons name={communityIcon} size={16} color={selected ? colors.onPrimary : colors.textSecondary} />
      ) : icon ? (
        <Ionicons name={icon} size={14} color={selected ? colors.onPrimary : colors.textSecondary} />
      ) : null}
      <AppText variant="small" style={selected ? { color: colors.onPrimary, fontWeight: '600' } : undefined}>
        {label}
      </AppText>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
});

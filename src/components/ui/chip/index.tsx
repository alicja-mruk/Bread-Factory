import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';

import { PressableScale } from '@/components/motion/pressable-scale';

import { AppText } from '@/components/ui/app-text';
import type { CommunityIconName, IconName } from '@/components/ui/icons';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

type ChipProps = {
  label: string;
  onPress?: () => void;
  icon?: IconName;
  communityIcon?: CommunityIconName;
  selected?: boolean;
  compact?: boolean;
};

export const Chip = ({ label, onPress, icon, communityIcon, selected, compact }: ChipProps) => {
  const { colors } = useTheme();

  return (
    <PressableScale
      scaleTo={0.93}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[
        styles.chip,
        compact && styles.compact,
        {
          backgroundColor: selected ? colors.primary : colors.surfaceAlt,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      {communityIcon ? (
        <MaterialCommunityIcons
          name={communityIcon}
          size={16}
          color={selected ? colors.onPrimary : colors.textSecondary}
        />
      ) : icon ? (
        <Ionicons
          name={icon}
          size={14}
          color={selected ? colors.onPrimary : colors.textSecondary}
        />
      ) : null}
      <AppText
        variant="small"
        style={[
          compact && { fontSize: 13, lineHeight: 18 },
          selected && { color: colors.onPrimary, fontWeight: '600' },
        ]}
      >
        {label}
      </AppText>
    </PressableScale>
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
  compact: { paddingHorizontal: 10, paddingVertical: 4, gap: 4 },
});

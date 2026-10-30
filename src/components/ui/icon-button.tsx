import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';

import { PressableScale } from '@/components/motion/pressable-scale';

import type { IconName } from '@/components/ui/icons';
import { useTheme } from '@/lib/theme';

type IconButtonProps = {
  icon: IconName;
  onPress: () => void;
  label: string;
  color?: string;
  size?: number;
};

export const IconButton = ({ icon, onPress, label, color, size = 22 }: IconButtonProps) => {
  const { colors } = useTheme();

  return (
    <PressableScale
      scaleTo={0.85}
      accessibilityLabel={label}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={styles.iconButton}
    >
      <Ionicons name={icon} size={size} color={color ?? colors.text} />
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  iconButton: { padding: 6 },
});

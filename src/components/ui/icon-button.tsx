import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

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
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, { opacity: pressed ? 0.6 : 1 }]}>
      <Ionicons name={icon} size={size} color={color ?? colors.text} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  iconButton: { padding: 6 },
});

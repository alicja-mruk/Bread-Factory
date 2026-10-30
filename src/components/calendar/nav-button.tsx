import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/lib/theme';

type NavButtonProps = {
  icon: 'play-back' | 'play-forward' | 'chevron-back' | 'chevron-forward';
  label: string;
  onPress: () => void;
};

export const NavButton = ({ icon, label, onPress }: NavButtonProps) => {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.nav,
        { backgroundColor: pressed ? colors.surfaceAlt : 'transparent' },
      ]}
    >
      <Ionicons name={icon} size={icon.startsWith('play') ? 14 : 20} color={colors.text} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  nav: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';

import { PressableScale } from '@/components/motion/pressable-scale';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';

export const ThemeToggle = () => {
  const { colors, scheme, setPreference } = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const toDark = scheme === 'light';

  return (
    <PressableScale
      scaleTo={0.88}
      accessibilityRole="button"
      accessibilityLabel={t(toDark ? 'signIn.themeToDark' : 'signIn.themeToLight')}
      onPress={() => setPreference(toDark ? 'dark' : 'light')}
      style={[
        styles.button,
        {
          top: insets.top + Spacing.sm,
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <Ionicons name={toDark ? 'moon-outline' : 'sunny-outline'} size={20} color={colors.text} />
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: Spacing.md,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
});

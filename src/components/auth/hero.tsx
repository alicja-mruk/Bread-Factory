import { Platform, StyleSheet, View } from 'react-native';

import { BrandLogo } from '@/components/auth/brand-logo';
import { AppText } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';

/** Brand header at the top of the sign-in screen on phones and narrow windows. */
export const Hero = () => {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <View style={[styles.hero, { backgroundColor: colors.primary }]}>
      <BrandLogo />
      <AppText variant="display" style={{ color: colors.onPrimary, fontSize: 38, lineHeight: 44 }}>
        Chlebek
      </AppText>
      <AppText style={{ color: colors.onPrimary, opacity: 0.9, textAlign: 'center' }}>{t('signIn.tagline')}</AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.lg,
    paddingTop: Platform.OS === 'web' ? 48 : 72,
    paddingBottom: 40,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
});

import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { BrandLogo } from '@/components/auth/brand-logo';
import { AppText, type IconName } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useI18n, type TranslationKey } from '@/i18n';
import { useTheme } from '@/lib/theme';

const FEATURES: { icon: IconName; key: TranslationKey }[] = [
  { icon: 'images-outline', key: 'signIn.feature.photos' },
  { icon: 'flask-outline', key: 'signIn.feature.recipes' },
  { icon: 'share-social-outline', key: 'signIn.feature.share' },
];

/** Left half of the sign-in screen on wide displays. */
export const BrandPanel = () => {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <View style={[styles.panel, { backgroundColor: colors.primary }]}>
      <BrandLogo />
      <AppText variant="display" style={{ color: colors.onPrimary, fontSize: 48, lineHeight: 54 }}>
        Chlebek
      </AppText>
      <AppText style={{ color: colors.onPrimary, fontSize: 18, opacity: 0.9, maxWidth: 420 }}>{t('signIn.tagline')}</AppText>
      <View style={{ gap: 16, marginTop: Spacing.lg }}>
        {FEATURES.map((f) => (
          <View key={f.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Ionicons name={f.icon} size={22} color={colors.onPrimary} />
            <AppText style={{ color: colors.onPrimary }}>{t(f.key)}</AppText>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  panel: { flex: 1, justifyContent: 'center', gap: 12, padding: 64 },
});

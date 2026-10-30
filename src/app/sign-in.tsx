import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { AppText, BreadIcon, Button, Card, Field, notify, type IconName } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useI18n, type TranslationKey } from '@/i18n';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { useTheme } from '@/lib/theme';

const FEATURES: { icon: IconName; key: TranslationKey }[] = [
  { icon: 'images-outline', key: 'signIn.feature.photos' },
  { icon: 'flask-outline', key: 'signIn.feature.recipes' },
  { icon: 'share-social-outline', key: 'signIn.feature.share' },
];

type Mode = 'in' | 'up';

export default function SignIn() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const wide = width >= 900;

  const [mode, setMode] = useState<Mode>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  function describe(error: { code?: string; message: string; status?: number }) {
    switch (error.code) {
      case 'invalid_credentials':
        return t('signIn.invalidCredentials');
      case 'user_already_exists':
        return t('signIn.userExists');
      case 'weak_password':
        return t('signIn.weakPassword');
      case 'email_not_confirmed':
        return t('signIn.emailNotConfirmed');
    }
    if (/fetch|network/i.test(error.message)) return t('signIn.network');
    return error.message;
  }

  async function submit() {
    if (!email.trim() || !password) return notify(t('signIn.missing'));
    setBusy(true);
    try {
      if (mode === 'in') {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      } else {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
        if (error) throw error;
        if (!data.session) notify(t('signIn.checkInbox'), t('signIn.confirmEmail'), 'info');
      }
    } catch (e) {
      notify(t('signIn.failed'), describe(e as { code?: string; message: string }));
    } finally {
      setBusy(false);
    }
  }

  const form = (
    <View style={styles.form}>
      <View style={[styles.segmented, { backgroundColor: colors.surfaceAlt }]}>
        {(['in', 'up'] as const).map((m) => (
          <Pressable
            key={m}
            accessibilityRole="tab"
            accessibilityState={{ selected: mode === m }}
            onPress={() => setMode(m)}
            style={[styles.segment, mode === m && { backgroundColor: colors.surface }]}>
            <AppText style={{ fontWeight: '600' }} secondary={mode !== m}>
              {m === 'in' ? t('signIn.submitIn') : t('signIn.submitUp')}
            </AppText>
          </Pressable>
        ))}
      </View>

      <View style={{ gap: 4 }}>
        <AppText variant="title" style={{ fontSize: 26 }}>
          {t(mode === 'in' ? 'signIn.title.in' : 'signIn.title.up')}
        </AppText>
        <AppText secondary>{t(mode === 'in' ? 'signIn.subtitle.in' : 'signIn.subtitle.up')}</AppText>
      </View>

      {!isSupabaseConfigured ? (
        <Card style={{ borderColor: colors.danger }}>
          <AppText variant="heading">{t('signIn.notConfigured')}</AppText>
          <AppText variant="small" secondary>
            {t('signIn.notConfiguredHelp')}
          </AppText>
        </Card>
      ) : null}

      <Field
        label={t('signIn.email')}
        icon="mail-outline"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <Field
        label={t('signIn.password')}
        icon="lock-closed-outline"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        autoComplete={mode === 'in' ? 'current-password' : 'new-password'}
        textContentType={mode === 'in' ? 'password' : 'newPassword'}
        onSubmitEditing={submit}
        right={
          <Pressable
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? t('signIn.hidePassword') : t('signIn.showPassword')}
            onPress={() => setShowPassword((v) => !v)}>
            <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textSecondary} />
          </Pressable>
        }
      />

      <Button
        label={mode === 'in' ? t('signIn.submitIn') : t('signIn.submitUp')}
        icon={mode === 'in' ? 'log-in-outline' : 'person-add-outline'}
        onPress={submit}
        loading={busy}
        style={{ marginTop: 4 }}
      />
    </View>
  );

  const logo = (
    <View style={[styles.logo, { backgroundColor: colors.onPrimary }]}>
      <BreadIcon size={44} color={colors.primary} />
    </View>
  );

  if (wide) {
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.background }}>
        <View style={[styles.brandPanel, { backgroundColor: colors.primary }]}>
          {logo}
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
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.formPane}
          keyboardShouldPersistTaps="handled">
          {form}
        </ScrollView>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled">
      <View style={[styles.hero, { backgroundColor: colors.primary }]}>
        {logo}
        <AppText variant="display" style={{ color: colors.onPrimary, fontSize: 38, lineHeight: 44 }}>
          Chlebek
        </AppText>
        <AppText style={{ color: colors.onPrimary, opacity: 0.9, textAlign: 'center' }}>{t('signIn.tagline')}</AppText>
      </View>
      <View style={styles.formPane}>{form}</View>
    </ScrollView>
  );
}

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
  logo: {
    width: 76,
    height: 76,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  brandPanel: { flex: 1, justifyContent: 'center', gap: 12, padding: 64 },
  formPane: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.lg },
  form: { width: '100%', maxWidth: 420, gap: 18 },
  segmented: { flexDirection: 'row', padding: 4, borderRadius: Radius.pill },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: Radius.pill },
});

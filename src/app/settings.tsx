import { View } from 'react-native';

import { AppText, Button, Card, Chip, Screen } from '@/components/ui';
import { useI18n, type Language } from '@/i18n';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { useTheme, type ThemePreference } from '@/lib/theme';

const THEMES: ThemePreference[] = ['system', 'light', 'dark'];
const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'pl', label: 'Polski' },
  { value: 'en', label: 'English' },
];

export default function Settings() {
  const { preference, setPreference, colors } = useTheme();
  const { t, language, setLanguage } = useI18n();
  const { session } = useAuth();

  const selected = (active: boolean) => ({
    borderRadius: 999,
    borderWidth: 2,
    borderColor: active ? colors.primary : 'transparent',
  });

  return (
    <Screen>
      <Card>
        <AppText variant="label" secondary>
          {t('settings.appearance')}
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {THEMES.map((value) => (
            <View key={value} style={selected(preference === value)}>
              <Chip label={t(`settings.theme.${value}`)} onPress={() => setPreference(value)} />
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="label" secondary>
          {t('settings.language')}
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          {LANGUAGES.map((l) => (
            <View key={l.value} style={selected(language === l.value)}>
              <Chip label={l.label} onPress={() => setLanguage(l.value)} />
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="label" secondary>
          {t('settings.account')}
        </AppText>
        <AppText>{session?.user.email}</AppText>
        <Button variant="secondary" icon="log-out-outline" label={t('settings.signOut')} onPress={() => supabase.auth.signOut()} />
      </Card>
    </Screen>
  );
}

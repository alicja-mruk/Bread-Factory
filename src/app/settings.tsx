import Constants from 'expo-constants';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Card, Chip, Screen } from '@/components/ui';
import { useI18n, type Language } from '@/i18n';
import { useAuth } from '@/lib/auth';
import { useSaveBread } from '@/api/breads';
import { listBreads } from '@/lib/breads';
import { parseBreadsJson } from '@/lib/backup';
import {
  analyticsConfigured,
  isAnalyticsEnabled,
  setAnalyticsEnabled,
  trackEvent,
} from '@/lib/analytics';
import { exportCsv, exportJson, pickJsonText } from '@/lib/export/files';
import { notify } from '@/lib/feedback';
import { supabase } from '@/lib/supabase';
import { useTheme, type ThemePreference } from '@/lib/theme';

const THEMES: ThemePreference[] = ['system', 'light', 'dark'];
const LANGUAGES: { value: Language; label: string }[] = [
  { value: 'pl', label: 'Polski' },
  { value: 'en', label: 'English' },
];

type OptionChipsProps<T extends string> = {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

const OptionChips = <T extends string>({ options, value, onChange }: OptionChipsProps<T>) => {
  const { colors } = useTheme();

  return (
    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
      {options.map((option) => (
        <View
          key={option.value}
          style={{
            borderRadius: 999,
            borderWidth: 2,
            borderColor: value === option.value ? colors.primary : 'transparent',
          }}
        >
          <Chip label={option.label} onPress={() => onChange(option.value)} />
        </View>
      ))}
    </View>
  );
};

const importBackup = async (
  t: ReturnType<typeof useI18n>['t'],
  saveBread: ReturnType<typeof useSaveBread>,
) => {
  try {
    const text = await pickJsonText();
    if (text === null) return;
    const parsed = parseBreadsJson(text);
    if (!parsed || parsed.breads.length === 0) {
      trackEvent('import_failed', { reason: 'invalid' });
      notify(t('common.error'), t('settings.importInvalid'));

      return;
    }
    for (const input of parsed.breads) await saveBread({ input, keptPhotos: [], newPhotos: [] });
    const skipped = parsed.skipped
      ? `\n${t('settings.importSkipped', { count: parsed.skipped })}`
      : '';
    trackEvent('import_backup', { count: parsed.breads.length, skipped: parsed.skipped });
    notify(t('settings.importDone', { count: parsed.breads.length }), skipped.trim(), 'info');
  } catch {
    trackEvent('import_failed', { reason: 'error' });
    notify(t('common.error'), t('settings.importFailed'));
  }
};

const Settings = () => {
  const { preference, setPreference } = useTheme();
  const { t, language, setLanguage } = useI18n();
  const { session } = useAuth();
  const saveBread = useSaveBread();
  const [analytics, setAnalytics] = useState(isAnalyticsEnabled());

  const changeLanguage = (value: Language) => {
    trackEvent('language_changed', { language: value });
    setLanguage(value);
  };

  const toggleAnalytics = async () => {
    const next = !analytics;
    setAnalytics(next);
    if (!next) trackEvent('analytics_toggled', { enabled: false });
    await setAnalyticsEnabled(next);
    if (next) trackEvent('analytics_toggled', { enabled: true });
  };

  const changeTheme = (value: ThemePreference) => {
    trackEvent('theme_changed', { theme: value });
    setPreference(value);
  };

  return (
    <Screen>
      <Card>
        <AppText variant="label" secondary>
          {t('settings.appearance')}
        </AppText>
        <OptionChips
          options={THEMES.map((value) => ({ value, label: t(`settings.theme.${value}`) }))}
          value={preference}
          onChange={changeTheme}
        />
      </Card>

      <Card>
        <AppText variant="label" secondary>
          {t('settings.language')}
        </AppText>
        <OptionChips options={LANGUAGES} value={language} onChange={changeLanguage} />
      </Card>

      <Card>
        <AppText variant="label" secondary>
          {t('settings.export')}
        </AppText>
        <Button
          variant="secondary"
          icon="download-outline"
          label={t('settings.exportCsv')}
          onPress={() =>
            listBreads()
              .then((breads) => {
                trackEvent('export', { format: 'csv', scope: 'all', count: breads.length });

                return exportCsv(breads);
              })
              .catch(() => {
                trackEvent('export_failed', { format: 'csv' });
                notify(t('common.error'), t('settings.exportFailed'));
              })
          }
        />
        <Button
          variant="secondary"
          icon="save-outline"
          label={t('settings.exportJson')}
          onPress={() =>
            listBreads()
              .then((breads) => {
                trackEvent('export', { format: 'json', scope: 'all', count: breads.length });

                return exportJson(breads);
              })
              .catch(() => {
                trackEvent('export_failed', { format: 'json' });
                notify(t('common.error'), t('settings.exportFailed'));
              })
          }
        />
        <Button
          variant="secondary"
          icon="push-outline"
          label={t('settings.importJson')}
          onPress={() => importBackup(t, saveBread)}
        />
      </Card>

      {analyticsConfigured ? (
        <Card>
          <AppText variant="label" secondary>
            {t('settings.analytics')}
          </AppText>
          <View style={{ flexDirection: 'row' }}>
            <Chip
              icon="stats-chart-outline"
              label={t('settings.analyticsShare')}
              selected={analytics}
              onPress={toggleAnalytics}
            />
          </View>
          <AppText variant="small" secondary>
            {t('settings.analyticsHelp')}
          </AppText>
        </Card>
      ) : null}

      <Card>
        <AppText variant="label" secondary>
          {t('settings.account')}
        </AppText>
        <AppText>{session?.user.email}</AppText>
        <Button
          variant="secondary"
          icon="log-out-outline"
          label={t('settings.signOut')}
          onPress={() => {
            trackEvent('sign_out');
            supabase.auth.signOut();
          }}
        />
      </Card>

      <AppText variant="small" secondary style={{ textAlign: 'center' }}>
        {t('settings.version', { value: Constants.expoConfig?.version ?? '' })}
      </AppText>
    </Screen>
  );
};

export default Settings;

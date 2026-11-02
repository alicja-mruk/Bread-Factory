import { View } from 'react-native';

import { AppText, Button, Card, Chip, Screen } from '@/components/ui';
import { useI18n, type Language } from '@/i18n';
import { useAuth } from '@/lib/auth';
import { useSaveBread } from '@/api/breads';
import { listBreads } from '@/lib/breads';
import { parseBreadsJson } from '@/lib/backup';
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
      notify(t('common.error'), t('settings.importInvalid'));

      return;
    }
    for (const input of parsed.breads) await saveBread({ input, keptPhotos: [], newPhotos: [] });
    const skipped = parsed.skipped
      ? `\n${t('settings.importSkipped', { count: parsed.skipped })}`
      : '';
    notify(t('settings.importDone', { count: parsed.breads.length }), skipped.trim(), 'info');
  } catch {
    notify(t('common.error'), t('settings.importFailed'));
  }
};

const Settings = () => {
  const { preference, setPreference } = useTheme();
  const { t, language, setLanguage } = useI18n();
  const { session } = useAuth();
  const saveBread = useSaveBread();

  return (
    <Screen>
      <Card>
        <AppText variant="label" secondary>
          {t('settings.appearance')}
        </AppText>
        <OptionChips
          options={THEMES.map((value) => ({ value, label: t(`settings.theme.${value}`) }))}
          value={preference}
          onChange={setPreference}
        />
      </Card>

      <Card>
        <AppText variant="label" secondary>
          {t('settings.language')}
        </AppText>
        <OptionChips options={LANGUAGES} value={language} onChange={setLanguage} />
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
              .then(exportCsv)
              .catch(() => notify(t('common.error'), t('settings.exportFailed')))
          }
        />
        <Button
          variant="secondary"
          icon="save-outline"
          label={t('settings.exportJson')}
          onPress={() =>
            listBreads()
              .then(exportJson)
              .catch(() => notify(t('common.error'), t('settings.exportFailed')))
          }
        />
        <Button
          variant="secondary"
          icon="push-outline"
          label={t('settings.importJson')}
          onPress={() => importBackup(t, saveBread)}
        />
      </Card>

      <Card>
        <AppText variant="label" secondary>
          {t('settings.account')}
        </AppText>
        <AppText>{session?.user.email}</AppText>
        <Button
          variant="secondary"
          icon="log-out-outline"
          label={t('settings.signOut')}
          onPress={() => supabase.auth.signOut()}
        />
      </Card>
    </Screen>
  );
};

export default Settings;

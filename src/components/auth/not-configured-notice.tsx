import { AppText, Card } from '@/components/ui';
import { useI18n } from '@/i18n';
import { useTheme } from '@/lib/theme';

/** Shown when the Supabase URL / key are missing from .env. */
export const NotConfiguredNotice = () => {
  const { t } = useI18n();
  const { colors } = useTheme();
  return (
    <Card style={{ borderColor: colors.danger }}>
      <AppText variant="heading">{t('signIn.notConfigured')}</AppText>
      <AppText variant="small" secondary>
        {t('signIn.notConfiguredHelp')}
      </AppText>
    </Card>
  );
};

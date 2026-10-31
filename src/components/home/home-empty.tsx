import { View } from 'react-native';

import { AppText, BreadIcon } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useI18n } from '@/i18n';

type HomeEmptyProps = {
  error: string | null;
  query: string;
  help?: string;
};

export const HomeEmpty = ({ error, query, help }: HomeEmptyProps) => {
  const { t } = useI18n();

  return (
    <View style={{ alignItems: 'center', padding: Spacing.xl, gap: 8 }}>
      <BreadIcon size={56} name={error ? 'bread-slice-outline' : 'baguette'} />
      <AppText variant="heading">
        {error ? t('home.loadFailed') : query ? t('home.noResultsTitle') : t('home.emptyTitle')}
      </AppText>
      <AppText secondary style={{ textAlign: 'center' }}>
        {error ?? (query ? t('home.noResultsHelp') : (help ?? t('home.emptyHelp')))}
      </AppText>
    </View>
  );
};

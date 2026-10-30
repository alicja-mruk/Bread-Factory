import { useWindowDimensions } from 'react-native';

import { DetailSkeleton } from '@/components/skeleton';
import { AppText, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';

/** What the detail screen shows until the bread has loaded, or when it no longer exists. */
export const DetailPlaceholder = ({ missing }: { missing: boolean }) => {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  return (
    <Screen padded={missing}>
      {missing ? <AppText secondary>{t('detail.missing')}</AppText> : <DetailSkeleton width={width} />}
    </Screen>
  );
};

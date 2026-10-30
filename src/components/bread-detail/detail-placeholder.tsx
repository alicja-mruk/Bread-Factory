import { useWindowDimensions } from 'react-native';

import { DetailSkeleton } from '@/components/skeleton';
import { AppText, Screen } from '@/components/ui';
import { useI18n } from '@/i18n';

type DetailPlaceholderProps = { missing: boolean };

export const DetailPlaceholder = ({ missing }: DetailPlaceholderProps) => {
  const { t } = useI18n();
  const { width } = useWindowDimensions();

  return (
    <Screen padded={missing}>
      {missing ? (
        <AppText secondary>{t('detail.missing')}</AppText>
      ) : (
        <DetailSkeleton width={width} />
      )}
    </Screen>
  );
};

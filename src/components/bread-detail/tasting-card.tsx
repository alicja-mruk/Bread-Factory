import { View } from 'react-native';

import { AppText, Card, RatingLabel, Stars } from '@/components/ui';
import { RATING_ICONS } from '@/constants/rating-icons';
import { useI18n } from '@/i18n';
import type { TastingRow } from '@/lib/bread-facts';

/** Star ratings that were filled in. Hidden when nothing was rated. */
export const TastingCard = ({ rows }: { rows: TastingRow[] }) => {
  const { t } = useI18n();
  const rated = rows.filter(([, , value]) => value);
  if (rated.length === 0) return null;
  return (
    <Card>
      <AppText variant="label" secondary>
        {t('detail.tasting')}
      </AppText>
      {rated.map(([kind, label, value]) => (
        <View key={kind} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <RatingLabel icon={RATING_ICONS[kind]} label={label} />
          <Stars value={value} />
        </View>
      ))}
    </Card>
  );
};

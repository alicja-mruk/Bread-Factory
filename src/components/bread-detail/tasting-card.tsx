import { View } from 'react-native';

import { CardTitle } from '@/components/bread-detail/card-title';
import { Card, Divider, RatingLabel, Stars } from '@/components/ui';
import { RATING_ICONS } from '@/constants/rating-icons';
import { useI18n } from '@/i18n';
import type { TastingRow } from '@/lib/bread-facts';

type TastingCardProps = { rows: TastingRow[] };

export const TastingCard = ({ rows }: TastingCardProps) => {
  const { t } = useI18n();
  const rated = rows.filter(([, , value]) => value);
  if (rated.length === 0) return null;

  return (
    <Card reveal style={{ gap: 0 }}>
      <CardTitle icon="star-outline" title={t('detail.tasting')} />
      {rated.map(([kind, label, value], i) => (
        <View key={kind}>
          {i > 0 ? <Divider /> : null}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingVertical: 11,
            }}
          >
            <RatingLabel icon={RATING_ICONS[kind]} label={label} />
            <Stars value={value} size={20} />
          </View>
        </View>
      ))}
    </Card>
  );
};

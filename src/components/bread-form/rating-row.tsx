import { View } from 'react-native';

import { RatingLabel, Stars } from '@/components/ui';
import { RATING_ICONS, type RatingKey } from '@/constants/rating-icons';

type RatingRowProps = {
  kind: RatingKey;
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  size?: number;
};

export const RatingRow = ({ kind, label, value, onChange, size }: RatingRowProps) => (
  <View
    style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
  >
    <RatingLabel icon={RATING_ICONS[kind]} label={label} />
    <Stars value={value} onChange={onChange} size={size ?? 24} />
  </View>
);

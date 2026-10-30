import { View } from 'react-native';

import { Chip } from '@/components/ui';

/** Row of one-tap suggestions shown under a field. A chip is highlighted while its value is the field's value. */
export const QuickValues = ({
  values,
  current,
  onPick,
  unit,
}: {
  values: readonly (string | number)[];
  current: string;
  onPick: (value: string) => void;
  /** Appended to the chip label only, e.g. "°C" gives "220 °C". */
  unit?: string;
}) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {values.map((v) => {
        const value = String(v);
        return (
          <Chip
            key={value}
            label={unit ? `${value} ${unit}` : value}
            selected={current.trim() === value}
            onPress={() => onPick(current.trim() === value ? '' : value)}
          />
        );
      })}
    </View>;

/** Suggestions that add text to a free-text field, e.g. flour types joined with " + ". */
export const QuickText = ({
  items,
  isUsed,
  onPick,
}: {
  items: { key: string; label: string }[];
  isUsed: (label: string) => boolean;
  onPick: (label: string) => void;
}) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {items.map((item) => (
        <Chip key={item.key} icon="add" label={item.label} selected={isUsed(item.label)} onPress={() => onPick(item.label)} />
      ))}
    </View>;

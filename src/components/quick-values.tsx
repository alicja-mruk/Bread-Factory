import { View } from 'react-native';

import { Chip } from '@/components/ui';

export const QuickValues = ({
  values,
  current,
  onPick,
  unit,
}: {
  values: readonly (string | number)[];
  current: string;
  onPick: (value: string) => void;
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

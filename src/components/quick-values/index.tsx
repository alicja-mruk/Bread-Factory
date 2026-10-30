import { View } from 'react-native';

import { Chip } from '@/components/ui';

type QuickValuesProps = {
  values: readonly (string | number)[];
  current: string;
  onPick: (value: string) => void;
  unit?: string;
};

export const QuickValues = ({ values, current, onPick, unit }: QuickValuesProps) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
    {values.map((v) => {
      const value = String(v);

      return (
        <Chip
          key={value}
          compact
          label={unit ? `${value} ${unit}` : value}
          selected={current.trim() === value}
          onPress={() => onPick(current.trim() === value ? '' : value)}
        />
      );
    })}
  </View>
);

type QuickTextProps = {
  items: { key: string; label: string }[];
  isUsed: (label: string) => boolean;
  onPick: (label: string) => void;
};

export const QuickText = ({ items, isUsed, onPick }: QuickTextProps) => (
  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
    {items.map((item) => (
      <Chip
        key={item.key}
        compact
        icon="add"
        label={item.label}
        selected={isUsed(item.label)}
        onPress={() => onPick(item.label)}
      />
    ))}
  </View>
);

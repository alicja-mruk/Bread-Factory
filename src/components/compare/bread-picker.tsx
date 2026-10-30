import { View } from 'react-native';

import { AppText, Card, Chip } from '@/components/ui';
import type { Bread } from '@/lib/types';

type BreadPickerProps = {
  title: string;
  breads: Bread[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export const BreadPicker = ({ title, breads, selectedId, onSelect }: BreadPickerProps) => (
  <Card>
    <AppText variant="label" secondary>
      {title}
    </AppText>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {breads.map((bread) => (
        <Chip
          key={bread.id}
          label={bread.title}
          selected={bread.id === selectedId}
          onPress={() => onSelect(bread.id)}
        />
      ))}
    </View>
  </Card>
);

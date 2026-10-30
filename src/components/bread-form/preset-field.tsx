import type { ComponentProps } from 'react';
import { View } from 'react-native';

import { QuickValues } from '@/components/quick-values';
import { Field } from '@/components/ui';

type PresetFieldProps = Omit<ComponentProps<typeof Field>, 'value' | 'onChangeText' | 'style'> & {
  style?: ComponentProps<typeof View>['style'];
  presets: readonly number[];
  unit?: string;
  value: string;
  onChangeText: (v: string) => void;
};

export const PresetField = ({
  style,
  presets,
  unit,
  value,
  onChangeText,
  ...field
}: PresetFieldProps) => (
  <View style={[{ gap: 10, minWidth: 0 }, style]}>
    <Field {...field} value={value} onChangeText={onChangeText} />
    <QuickValues
      values={presets}
      current={value}
      onPick={onChangeText}
      unit={unit ?? field.suffix}
    />
  </View>
);

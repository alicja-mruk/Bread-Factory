import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

type Option<T extends string> = { value: T; label: string };

/** Pill-shaped switch between a few options (here: sign in / create account). */
export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
}) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.value)}
            style={[styles.segment, active && { backgroundColor: colors.surface }]}>
            <AppText style={{ fontWeight: '600' }} secondary={!active}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  track: { flexDirection: 'row', padding: 4, borderRadius: Radius.pill },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: Radius.pill },
});

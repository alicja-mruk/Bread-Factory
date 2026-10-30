import { Ionicons } from '@expo/vector-icons';
import { createElement } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/lib/theme';

type Props = {
  label: string;
  /** ISO date, "YYYY-MM-DD". */
  value: string;
  onChange: (iso: string) => void;
  style?: StyleProp<ViewStyle>;
};

/** Browser date picker: a native <input type="date">, which opens the OS calendar on every browser. */
export function DateField({ label, value, onChange, style }: Props) {
  const { colors, scheme } = useTheme();

  return (
    <View style={[{ gap: 6 }, style]}>
      <AppText variant="label" secondary>
        {label}
      </AppText>
      <View style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
        {createElement('input', {
          type: 'date',
          value,
          'aria-label': label,
          onChange: (e: { target: { value: string } }) => {
            if (e.target.value) onChange(e.target.value);
          },
          style: {
            flex: 1,
            minHeight: 44,
            border: 'none',
            outline: 'none',
            background: 'transparent',
            color: colors.text,
            colorScheme: scheme,
            fontSize: 16,
            fontFamily: 'inherit',
          },
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
});

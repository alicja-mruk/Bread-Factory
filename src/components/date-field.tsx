import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { CalendarDialog } from '@/components/calendar/calendar-dialog';
import { AppText } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { formatDate } from '@/lib/format';
import { useTheme } from '@/lib/theme';

type DateFieldProps = {
  label: string;
  /** ISO date, "YYYY-MM-DD". */
  value: string;
  onChange: (iso: string) => void;
  style?: StyleProp<ViewStyle>;
};

/** One calendar for every platform, so it follows the app theme and language. */
export const DateField = ({ label, value, onChange, style }: DateFieldProps) => {
  const { colors } = useTheme();
  const { locale } = useI18n();
  const [open, setOpen] = useState(false);
  const shown = formatDate(value, locale);

  return (
    <View style={[{ gap: 6, minWidth: 0 }, style]}>
      <AppText variant="label" secondary>
        {label}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${shown}`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [
          styles.box,
          { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
        ]}>
        <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
        <AppText style={{ flex: 1 }}>{shown}</AppText>
        <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
      </Pressable>
      {open ? (
        <CalendarDialog
          value={value}
          onClose={() => setOpen(false)}
          onSelect={(iso) => {
            onChange(iso);
            setOpen(false);
          }}
        />
      ) : null}
    </View>
  );
};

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

import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerAndroid, type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useI18n } from '@/i18n';
import { formatDate, parseIso, toIso } from '@/lib/format';
import { useTheme } from '@/lib/theme';

type Props = {
  label: string;
  /** ISO date, "YYYY-MM-DD". */
  value: string;
  onChange: (iso: string) => void;
  style?: StyleProp<ViewStyle>;
};

/** Native date picker (iOS compact picker, Android dialog). The web version lives in date-field.web.tsx. */
export function DateField({ label, value, onChange, style }: Props) {
  const { colors, scheme } = useTheme();
  const { locale } = useI18n();
  const date = parseIso(value);

  const handle = (_event: DateTimePickerEvent, picked?: Date) => {
    if (picked) onChange(toIso(picked));
  };

  return (
    <View style={[{ gap: 6 }, style]}>
      <AppText variant="label" secondary>
        {label}
      </AppText>
      <View style={[styles.box, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />
        {Platform.OS === 'ios' ? (
          <DateTimePicker
            value={date}
            mode="date"
            display="compact"
            locale={locale}
            themeVariant={scheme}
            accentColor={colors.primary}
            onChange={handle}
          />
        ) : (
          <Pressable
            accessibilityRole="button"
            style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}
            onPress={() => DateTimePickerAndroid.open({ value: date, mode: 'date', onChange: handle })}>
            <AppText>{formatDate(value, locale)}</AppText>
          </Pressable>
        )}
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

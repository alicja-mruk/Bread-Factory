import { Pressable, View } from 'react-native';

import { calendarStyles as styles } from '@/components/calendar/styles';
import { AppText } from '@/components/ui';
import { formatDate } from '@/lib/format';
import { useTheme } from '@/lib/theme';

type DayCellProps = {
  day: number;
  iso: string;
  isSelected: boolean;
  isToday: boolean;
  locale: string;
  onSelect: (iso: string) => void;
};

export const DayCell = ({ day, iso, isSelected, isToday, locale, onSelect }: DayCellProps) => {
  const { colors } = useTheme();

  return (
    <View style={styles.cell}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isSelected }}
        accessibilityLabel={formatDate(iso, locale)}
        onPress={() => onSelect(iso)}
        style={({ pressed }) => [
          styles.day,
          isSelected && { backgroundColor: colors.primary },
          !isSelected && isToday && { borderColor: colors.primary, borderWidth: 1.5 },
          pressed && !isSelected && { backgroundColor: colors.surfaceAlt },
        ]}
      >
        <AppText
          style={[{ fontSize: 15 }, isSelected && { color: colors.onPrimary, fontWeight: '700' }]}
        >
          {day}
        </AppText>
      </Pressable>
    </View>
  );
};

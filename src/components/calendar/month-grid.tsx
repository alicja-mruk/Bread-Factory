import { View } from 'react-native';

import { DayCell } from '@/components/calendar/day-cell';
import { calendarStyles as styles } from '@/components/calendar/styles';
import { AppText } from '@/components/ui';
import { buildMonthGrid, weekdayLabels, type MonthView } from '@/lib/calendar';
import { toIso } from '@/lib/format';

type MonthGridProps = {
  view: MonthView;
  /** Selected ISO date. */
  value: string;
  /** Today as ISO date. */
  today: string;
  locale: string;
  onSelect: (iso: string) => void;
};

/** Weekday header plus the day cells of one month. */
export const MonthGrid = ({ view, value, today, locale, onSelect }: MonthGridProps) => (
  <>
    <View style={styles.week}>
      {weekdayLabels(locale).map((d, i) => (
        <View key={i} style={styles.cell}>
          <AppText variant="small" secondary style={{ fontWeight: '600' }}>
            {d}
          </AppText>
        </View>
      ))}
    </View>

    <View style={styles.week}>
      {buildMonthGrid(view.year, view.month).map((day, i) => {
        if (day === null) return <View key={`e${i}`} style={styles.cell} />;
        const iso = toIso(new Date(view.year, view.month, day));
        return (
          <DayCell
            key={iso}
            day={day}
            iso={iso}
            isSelected={iso === value}
            isToday={iso === today}
            locale={locale}
            onSelect={onSelect}
          />
        );
      })}
    </View>
  </>
);

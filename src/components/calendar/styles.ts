import { StyleSheet } from 'react-native';

/** Grid sizing shared by the weekday header, empty cells and day cells. */
export const calendarStyles = StyleSheet.create({
  week: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 42, alignItems: 'center', justifyContent: 'center' },
  day: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});

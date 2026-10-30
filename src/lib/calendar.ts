export type MonthView = { year: number; month: number };

/** The days of a month laid out in weeks that start on Monday; leading cells before the 1st are null. */
export const buildMonthGrid = (year: number, month: number): (number | null)[] => {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return [...Array<null>(offset).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
};

/** Moves a month view by `delta` months (negative goes back), rolling over the year. */
export const shiftMonth = ({ year, month }: MonthView, delta: number): MonthView => {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
};

/** Narrow weekday names starting on Monday, e.g. "P W Ś C P S N". */
export const weekdayLabels = (locale: string): string[] =>
  // 2024-01-01 is a Monday.
  Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(locale, { weekday: 'narrow' }));

/** "października 2026" style heading for a month. */
export const monthTitle = (year: number, month: number, locale: string): string =>
  new Date(year, month, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' });

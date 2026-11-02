import dayjs from 'dayjs';

import { formatMonthYear, formatWeekdayInitial } from '@/lib/format';

export type MonthView = { year: number; month: number };

const firstOf = (year: number, month: number) => dayjs(new Date(year, month, 1));

export const buildMonthGrid = (year: number, month: number): (number | null)[] => {
  const first = firstOf(year, month);
  const offset = (first.day() + 6) % 7;

  return [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: first.daysInMonth() }, (_, i) => i + 1),
  ];
};

export const shiftMonth = ({ year, month }: MonthView, delta: number): MonthView => {
  const d = firstOf(year, month).add(delta, 'month');

  return { year: d.year(), month: d.month() };
};

export const weekdayLabels = (locale: string): string[] =>
  Array.from({ length: 7 }, (_, i) => formatWeekdayInitial(i, locale));

export const monthTitle = (year: number, month: number, locale: string): string =>
  formatMonthYear(year, month, locale);

import dayjs, { type ConfigType } from 'dayjs';
import 'dayjs/locale/en-gb';
import 'dayjs/locale/pl';

const ISO_FORMAT = 'YYYY-MM-DD';

const inLocale = (value: ConfigType, locale: string) =>
  dayjs(value).locale(locale.toLowerCase().startsWith('pl') ? 'pl' : 'en-gb');

export const parseIso = (iso: string): Date => dayjs(iso).toDate();

export const toIso = (date: Date): string => dayjs(date).format(ISO_FORMAT);

export const todayIso = (): string => dayjs().format(ISO_FORMAT);

export const formatDate = (iso: string, locale: string): string =>
  inLocale(iso, locale).format('D MMM YYYY');

export const formatTime = (value: ConfigType, locale: string): string =>
  inLocale(value, locale).format('HH:mm');

export const formatDateTime = (value: ConfigType, locale: string): string =>
  inLocale(value, locale).format('D MMM, HH:mm');

export const formatMonthShort = (month: string, locale: string): string =>
  inLocale(`${month}-01`, locale).format('MMM');

export const formatMonthYear = (year: number, month: number, locale: string): string =>
  inLocale(new Date(year, month, 1), locale).format('MMMM YYYY');

export const formatWeekdayInitial = (weekdayIndex: number, locale: string): string =>
  inLocale(new Date(2024, 0, 1), locale)
    .add(weekdayIndex, 'day')
    .format('dd')
    .charAt(0)
    .toUpperCase();

export const parseNumber = (text: string): number | null => {
  const n = Number(text.trim().replace(',', '.'));

  return text.trim() === '' || Number.isNaN(n) ? null : n;
};
